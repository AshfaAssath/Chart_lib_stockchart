import '../../UIApp/VueApp.umd';

export default class UiAdapter {
    constructor (callbackFunctions) {
        this.callbackFunc = callbackFunctions
    }

    initializeUiAdapter (props) {
        VueApp.createMyApp(props, this);
    }

   handleUIChartActions(args) {
        if (this.callbackFunc && this.callbackFunc.handleUIChartActions) {
            this.callbackFunc.handleUIChartActions(args);
        }
   }

   handleExternalChartActions (args) {
       switch (args.type) {
           case 'INDICATOR':
               if (args.studyKey) {
                   const listObj = args.type === 'INDICATOR' ? this.indicatorList :
                       args.type === 'STRATEGY' ? this.strategyList :
                           args.type === 'PATTERN' ? this.patternList : undefined;

                   const studyObj = listObj[args.studyKey];

                   if (this.getChartCompCount() >= ChartCoreConstants.MaxNumOfPanels && !studyObj.sharedParams.overlay) {
                       services.messageService.showMessageDialog(this.app.lang.messages.maximumPanelReached, utilities.Constants.MessageTypes.Warning);
                       return false;
                   } else if (this.getTotalStudyCount() >= ChartCoreConstants.MaxNoOfTotalStrategies) {
                       services.messageService.showMessageDialog(this.app.lang.messages.maximumStrategyReached, utilities.Constants.MessageTypes.Warning);
                       return false;
                   }

                   if (studyObj) {
                       const stratId = this.get('baseChart').quickAddStudy(studyObj);
                       const chartComponent = this.baseChart.getChartComponent(stratId);

                       if (chartComponent) {
                           const strategy = this.baseChart._getChartStrategy(chartComponent, stratId);

                           if (strategy) {
                               this.createStudy(strategy);

                               if (this.get('baseChart').calcDP.dataSource.length === 0) {
                                   this.get('baseChart').onRevalidateChart();
                               }

                               setTimeout(() => {
                                   this.sendChartState();
                               }, 200);

                               // Capitalize the first letter and concatenate with the rest of the string
                               let strategyType = args.type.toLowerCase();
                               strategyType = strategyType.charAt(0).toUpperCase() + strategyType.slice(1);

                               services.messageService.showMessageDialog(this.app.lang.messages.indiAddedSuccessfully.replace('[TECHNICAL]', strategyType), utilities.Constants.MessageTypes.Success);
                           }
                       }
                   }
               }
               break;
           case 'MOVINGAVERAGE':
               this.onSelectMAType(undefined, args);
               break;
           case 'LINESTUDY':
               if (args.studyKey) {
                   if (args.studyKey === 'toggle_showHide') {
                       const constObj = ChartStudies.LineStyleToolCategory[args.studyKey];
                       const categoryLineStyleTool = this.lineStyles[constObj.Category];

                       if (categoryLineStyleTool) {
                           this.showHideLS();
                       }
                   } else if (args.subAction === 'add') {
                       const constObj = ChartStudies.LineStudies[args.studyKey];
                       const categoryLineStudyArr = this.lineStyles[constObj.Category].lineStudyArray;
                       let studyObj;

                       if (categoryLineStudyArr) {
                           studyObj = categoryLineStudyArr.find(study => study.chartID === args.studyKey);
                       } else {
                           studyObj = this.lineStyles[constObj.Category];
                       }

                       if (studyObj) {
                           if (!this.crossHairEnabled) {
                               this._enableCrossHair(ChartCoreConstants.CrossHair.Normal);
                               this.baseChart.crosshair.setNextPosition();
                               this.baseChart.crosshair.drawGraphics();
                               this.baseChart.pixiApp.render();
                           }

                           this._setLineStudy(studyObj, 'dfn-one-chart');
                       }
                   } else if (args.subAction === 'remove_all') {
                       // To remove all line studies including highlighted ones
                       this.baseChart.highlitedLineStudy = false;
                       this.deleteAllLineStudies(false);
                   }
               }
               break;

       }
   }
}