import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { WorkerService } from '../../../shared/services/worker.service';
import { FormsService } from 'src/app/shared/services/forms.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-pay-advice',
    templateUrl: './pay-advice.component.html',
    styleUrls: ['./pay-advice.component.css'],
    standalone: false
})
export class PayAdviceComponent implements OnInit {

  workerId: string;

  clients: any;
  payAdviceItems: any;

  clientFilter: string = "";
  startFilter: string ;
  endFilter: string
  ;
  refEdit: number ;
  companyName = environment.appName;


  selectedClient: number;

  page = 1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  paymentRefNo:any;

  loading2: boolean;
  agencyId:string;
  payAdvice: any;
  payAdviceId: any;
  grossPay: any;
  myUser: any;
  worker: any;
  payAdviceShifts: any[];
  agency: any;
  application: any;
  claimsTotal = 0;

  constructor(
    private activateRoute: ActivatedRoute,
    private router: Router,
    private toast: ToastrService,
    private authService: AuthService,
    private formsService: FormsService,
    private agencyService: AgencyService,
    private workerService: WorkerService,
    private modalService: NgbModal,
    private storageService: StorageService,
    // public datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
    this.activateRoute.params.subscribe((params) => {
      this.payAdviceId = params["id"],
      this.workerId = params["workerId"]
    });
    this.getPayAdvice();
    this.myUser = this.authService.getDisplayName();
    this.getWorker();
    this.getAgency();
    this.getApplication();

  }

  getPayAdvice(){
    this.agencyService.getWorkerPayAdvice(this.payAdviceId).subscribe(
    // this.agencyService.getClientpayAdvice(this.payAdviceId ).subscribe(
      data => {
        console.log(data);

        this.payAdvice = data;
        let total = 0;

        data.payAdviceItemResult.forEach(p => {
            total+=p.total;
        });

        this.grossPay = total;
        this.payAdvice.units = total;
        console.log(this.payAdvice)




          // Combine shifts
          this.payAdviceShifts = [];
          var arr = [];
          let shifts = data.payAdviceItemResult;

          for(var i =0; i< shifts.length; i++){
            var shift = shifts[i];
             shift.tot = shifts[i].total;
             shift.num = shifts[i].numberOfHoursWorked;

            if(!arr.includes(shifts[i].shiftId)){
              var shiftId = shifts[i].shiftId;


              for(var j = 0; j< shifts.length; j++){

                if(shifts[j].shiftId == shiftId && i!=j){
                  var total1 = parseFloat(shift.tot) + parseFloat(shifts[j].total);
                  var numberOfHoursWorked = parseFloat(shift.num) + parseFloat(shifts[j].numberOfHoursWorked);
                  shift.tot = (Math.round(total1*100)/100);
                  shift.num = (Math.round(numberOfHoursWorked*100)/100);
                  // console.log(shift);
                }
              }
              arr.push(shiftId);
              this.payAdviceShifts.push(shift)
            }

          }

          console.log(this.payAdviceShifts);

          console.log(this.payAdvice)


          this.payAdvice.shiftExpenseClaims.forEach(c => {
            this.claimsTotal += c.amount;

          });

      }
    );
  }

  getWorker(){

    this.workerService.getWorkerById(this.workerId).subscribe(
      data => {
        this.worker = data;
        // console.log(this.worker)
        // this.agencyId = data.agencyId;
      }
    );
  }



  getAgency(){
    this.agencyService.getAgencyById(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {  this.agency=data;  }
    );
  }


  getApplication(){
    this.formsService.getAgencyWorkerApplication(this.workerId, this.agencyId).subscribe(

      data => {
        if(data?.submitted){
          this.application = data;
        }else{
          this.application = null;
        }
        // console.log(this.application);

      }
    );
  }




}
