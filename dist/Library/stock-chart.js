import UiAdapter from './Adapters/ui-adapter';
import TechnicalStudies from './assets/chart-technical-studies';

export default class StockChart {
    constructor (props, userId) {
        this.props = props;
        this.userId = userId;
        this.AppType = props.AppType;
        this.defaultLineStudies = TechnicalStudies.LineStudies[userId];

        this.configProps();

        //Handle callbacks
        // this.handleLineStudyCallBack = this.handleLineStudy.bind(this);
        this.handleUIChartActionsCallBack = this.handleExternalChartActions.bind(this);

        this.uiAdapter = new UiAdapter ({
            // handleLineStudy: this.handleLineStudyCallBack,
            handleUIChartActions: this.handleUIChartActionsCallBack
        });

        // Add this function, to be use in mobile
        window.handleAppEventFromWebView = function (args) {
            console.log(args);
        }
    }

    init () {
        this.uiAdapter.initializeUiAdapter(this.props);
    }

    configProps () {
        const excludeStudies = this.props.config.chartLineStudyPanel.excludeStudies || [];

        const filteredLineStudyProps = this.defaultLineStudies.map(category => {
            const filteredSubcategories = category.subcategories.filter(sub =>
                !excludeStudies.includes(sub.id)
            );
            return { ...category, subcategories: filteredSubcategories };
        });

        this.defaultLineStudies = filteredLineStudyProps;
        this.props.config.chartLineStudyPanel.props.lineStudiesList = filteredLineStudyProps;
    }

    #getIndicatorsList () {
        return TechnicalStudies.Indicators;
    }

    #getLineStudiesList () {
        return this.defaultLineStudies;
    }

    handleLineStudy (study) {
        console.log("ui", study);
    }

    handleExternalChartActions (args) {
        console.log("ui", args);
    }

    getMovingAveragesList () {
        return TechnicalStudies.MovingAverages;
    }
}