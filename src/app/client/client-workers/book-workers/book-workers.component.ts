import { ShiftService } from './../../../shared/services/shift.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { WorkerService } from './../../../shared/services/worker.service';
import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { StorageService } from 'src/app/shared/services/storage.service';
declare var $: any;

@Component({
    selector: 'app-book-workers',
    templateUrl: './book-workers.component.html',
    styleUrls: ['./book-workers.component.css'],
    standalone: false
})
export class BookWorkersComponent implements OnInit {

  shiftId: number;
  shiftGender: string;
  shiftAssCode: string;
  agencies: any;

  workers: any;
  selectedWorker : number;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  constructor(
    private router: Router,
    private workerService: WorkerService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private shiftService: ShiftService,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    let info = JSON.parse(this.storageService.decrypt(sessionStorage.getItem('myData')));

    if(!info){
      this.shiftsPage();
    }

    this.shiftId = info[0];
    this.agencies = info[1];
    this.shiftGender = info[2];
    this.shiftAssCode = info[3];

    this.getWorkers();
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getWorkers();
  }

  getWorkers(){

    let info = {
      agencyId: this.agencies
    };

    this.workerService.getWorkersUnderAgency(this.shiftAssCode, info, this.shiftGender).subscribe(
      data => {
        // console.table(data);
        this.totalItems = data.length;
        this.first = true;
        this.last = true;

        if(this.page * this.pageSize > data.length){
          this.showin = data.length;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.workers = data;
      }
    );
  }

  openModal(modal) {
    this.modalService.open(modal, {centered: true, size: 'md'});
  }

  shiftsPage(){
    this.router.navigate(['/client/shifts/list']);
  }

  selectWorker(ref){
    let check = $('#worker-' + ref).is(':checked');
    // console.log(check);

    if(check){
      this.selectedWorker = ref;
    }

    // console.log(this.selectedWorkers);

  }

  bookWorkers(){
    // this.toast.info('Processing Bookings.');

    // let i = 0, j = 0;
    // this.agencies.forEach(a => {
    //   i++;
    //   this.newBooking(this.shiftId, a, this.selectedWorker, true);
    // });
    this.newBooking(this.shiftId, 0, this.selectedWorker, true);

    this.modalService.dismissAll();
  }

  newBooking(shift, agent, worker, last){
    // console.log(shift, agent, worker, last);

    this.shiftService.newBookShift(shift, worker).subscribe(
      resp => {
        // console.table(resp);

        if(last){
          this.toast.success('Worker Booked Successfully.');
          sessionStorage.clear();
          this.shiftsPage();
        }
      },
      err => {





      }
    );

  }

  selectAll(){

  }

}
