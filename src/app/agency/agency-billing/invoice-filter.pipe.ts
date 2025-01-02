import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'invoiceFilter',
    standalone: false
})
export class InvoiceFilterPipe implements PipeTransform {

  rates: any;

  transform(values: any[], directorateFilter:string, startDateFilter:string, endDateFilter:string): any[] {
    var val;
    var result=values;
    let v = values?.length;

    for(let i = 0; i < v ; i++){
      // create date objects
      values[i].shiftDate1 =    this.formatDate(values[i].shiftDate);
      values[i].shiftEndDate1  =this.formatDate(values[i].shiftEndDate);
    };


    if (directorateFilter && directorateFilter!="") {
      result = values.filter(v => v.directorate == directorateFilter);
    }
    if (startDateFilter) {
      result = values.filter(v => v.shiftDate1 >= startDateFilter);
      console.log(values[0].shiftDate1 , startDateFilter);
    }
    if (endDateFilter) {
      result = values.filter(v => v.shiftEndDate1 <= endDateFilter);
    }

    // console.log(result);

    return result;

  }

  formatDate(date){
    const myArray = date.split("/");
    if(myArray.length>=2){
      let formateddate =myArray[2] + "-" +myArray[1] +"-"+myArray[0] ;
      return formateddate;
    }else{
      return date;
    }

  }
}
