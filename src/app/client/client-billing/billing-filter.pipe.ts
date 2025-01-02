import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'billingFilter',
    standalone: false
})
export class BillingFilterPipe implements PipeTransform {

  rates: any;

  transform(values: any[], clientId:string, startDate:string, endDate:string): any[] {
    var val= values;

    if(values){
      if(startDate){ val = values.filter(v => v.invoiceItemResult[0].startDate >= startDate)}
      console.log(val);
      console.log(startDate);
      return val
    }else return values

  }

}
