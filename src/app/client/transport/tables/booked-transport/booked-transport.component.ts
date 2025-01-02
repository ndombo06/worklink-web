import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
//import { TransportService } from './../../../../shared/services/shift.service';
import { Component, Input, OnInit } from '@angular/core';
import { TransportService } from 'src/app/shared/services/transport.service';
//import { ShiftService } from 'src/app/shared/services/shift.service';

@Component({
    selector: 'app-booked-transport',
    templateUrl: './booked-shifts.component.html',
    styleUrls: ['./booked-transport.component.css'],
    standalone: false
})
export class BookedTransportComponent implements OnInit {
  @Input('agencyFilter') agencyFilter = '';
  @Input('clientFilter') clientFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';
  @Input('directorateFilter') directorateFilter = '';

  shifts: any= [];
  shiftInfo: any;
  selectedShift: number;

  userType: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  showNotes: boolean;
  selectedTransport: any;

  constructor(
    private transportService: TransportService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal
  ) {
    this.userType = authService.getUserType();
   }

  ngOnInit(): void {
    this.getShifts();

    if(this.userType == 'admin'){
      this.showNotes = true;
    }
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getShifts();
  }

  openViewModal(modal, selectedTransport){
    this.selectedTransport = selectedTransport;
    this.modalService.open(modal, {centered: true});
  }

  getShifts(){
    this.transportService.getPaginatedTransportsByStatus(this.page - 1, this.pageSize, 'BOOKED').subscribe(
      data => {
        // console.table(data);

        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.shifts = data.content;
      },
      err => {




      }
    );
  }

  viewDetails(ref, modal){
    if(ref){
      this.shifts.forEach(r => {
        if(r.id == ref){
          this.shiftInfo = r;
        }
      });

      // check show notes issue
      if(this.userType != 'admin'){
        this.userType == 'agency' ? this.showNotes = this.shiftInfo.showNoteToAgency : this.userType == 'client' ? this.showNotes = this.shiftInfo.showNoteToFw : this.showNotes = false;
      }

      this.openBigModal(modal);
    }

    // console.table(this.shiftInfo);
  }

  editDetails(ref){
    this.router.navigate([`/${this.userType}/shifts/edit/${ref}`]);
  }

  loadAgency(ref, modal){
    if(ref){
      this.selectedShift = ref;

      this.openModal(modal);
    }
  }

  deleteShift(){

    if(this.selectedShift){
      this.transportService.cancelTransport(this.selectedShift).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getShifts();
          this.toast.success('Shift Deleted Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  }

  openBigModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
