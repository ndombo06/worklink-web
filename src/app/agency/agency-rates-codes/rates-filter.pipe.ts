import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'ratesFilter',
    standalone: false
})
export class RatesFilterPipe implements PipeTransform {


  transform(values: any[], filterd:string, filterc:string, filtere:string, filtert:string): any[] {

    var val = [];
    var val2 = [];
    var val3 = [];
    var val4 = [];
    var val5 = [];
    var val6 = [];
    var val7 = [];

    if(filterd)values = values.filter(v => v.directorate == filterd);
    if(filtere)values = values.filter(v => v.assignmentCode == filtere);
    if(filterc)values = values.filter(v => v.clientId == filterc);
    if(filtert)values = values.filter(v => v.shiftType == filtert);

    val = (values?.filter(v => v.dayOfWeek == 'MONDAY'));
    val2 = (values?.filter(v => v.dayOfWeek == 'TUESDAY'));
    val3 = (values?.filter(v => v.dayOfWeek == 'WEDNESDAY'));
    val4 = (values?.filter(v => v.dayOfWeek == 'THURSDAY'));
    val5 = (values?.filter(v => v.dayOfWeek == 'FRIDAY'));
    val6 = (values?.filter(v => v.dayOfWeek == 'SATURDAY'));
    val7 = (values?.filter(v => v.dayOfWeek == 'SUNDAY'));

    if(filterd && filtere && filterc && filtert){
      this.checkConflicts(val);
      this.checkConflicts(val2);
      this.checkConflicts(val3);
      this.checkConflicts(val4);
      this.checkConflicts(val5);
      this.checkConflicts(val5);
      this.checkConflicts(val6);
      this.checkConflicts(val7);
    }

    return val?.concat(val2,val3,val4,val5,val6,val7);
  }

  checkConflicts(arr){
    var range = [];
    var start;
    var end;

    arr.forEach(e => {
      if(e.startTime>e.endTime){
        start = toTime(e.startTime);
        end = toTime('00:00');
      }else{
        start = toTime(e.startTime);
        end = toTime(e.endTime);
      }



      console.log("Checking conflicts");
      if(range.length==0){
        console.log("range");
        range = [[start],[end]];
      }else{

        for (let i = 0; i < range[0].length; i++) {
          if((
            ((range[0][i]<=start && range[1][i]<=start) && (range[0][i]<=end && range[1][i]<=end))
          ||
          ( (range[0][i]>=start && range[1][i]>=start) && (range[0][i]>=end && range[1][i]>=end))
          )){
              ////
          }else{
            console.error("There is a coflict: ", e, range);
            // e.conflict = true;
          }
        }

      range[0].push(start);
      range[1].push(end);
      }


    });
  }

}


function toTime(timeString){
    var timeTokens = timeString.split(':');
    return new Date(1970,0,1, timeTokens[0], timeTokens[1]);
}

