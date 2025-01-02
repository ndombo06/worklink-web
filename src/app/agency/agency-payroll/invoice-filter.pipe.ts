import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'payAdviceFilter',
    standalone: false
})
export class InvoiceFilterPipe implements PipeTransform {

  rates: any;

  transform(values: any[], directorateFilter:string, startDateFilter:string, endDateFilter:string): any[] {

    console.log(values);

    if(!values){return null }

    var result=values;
    let v = values.length;


    for(let i = 0; i < v ; i++){
      values[i].shiftDate1 =    this.formatDate(values[i].shiftDate);
      values[i].shiftEndDate1  =this.formatDate(values[i].shiftEndDate);
    };

    if (startDateFilter) {
      values = values.filter(v => v.shiftDate1 >= startDateFilter);
    }
    if (endDateFilter) {
      values = values.filter(v => v.shiftEndDate1 <= endDateFilter);
    }

    // if (directorateFilter!="") {
    //   result = values.filter(v => v.directorate == directorateFilter);
    // }else{
    //   result = values.filter(v => v.directorate != directorateFilter);

    // }


    result = values.filter(v => v.released == true);


    return result;

  }

  formatDate(date){
    if(date){
      const myArray = date.split("/");
      if(myArray.length>=2){
        let formateddate =myArray[2] + "-" +myArray[1] +"-"+myArray[0] ;
        return formateddate;
      }else{
        return date;
      }

    }else return null;
  }
}
