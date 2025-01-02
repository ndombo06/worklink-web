import { Pipe, PipeTransform } from '@angular/core';
import { resourceLimits } from 'worker_threads';

@Pipe({
    name: 'ratesFilter',
    standalone: false
})
export class ClientRatesFilterPipe implements PipeTransform {

  rates: any;
  transform(values: any[], agencyId:number,assignmentCodeId:string, directorate:string ): any[] {
    console.log(assignmentCodeId, values);
    var result = values || [];

    if(assignmentCodeId){
      result = result.filter(v => v.assignmentCodeId == assignmentCodeId);
    };
    if(directorate){
      result = result.filter(v => v.directorate == directorate);
    }
    if(agencyId){
      result = result.filter(v => v.agencyId == agencyId);
    }


    return result;
  }

}
