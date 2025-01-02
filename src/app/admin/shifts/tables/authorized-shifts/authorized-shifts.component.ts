import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ShiftService } from './../../../../shared/services/shift.service';
import { Component, Input, OnInit } from '@angular/core';

@Component({
    selector: 'app-authorized-shifts',
    templateUrl: './authorized-shifts.component.html',
    styleUrls: ['./authorized-shifts.component.css'],
    standalone: false
})
export class AuthorizedShiftsComponent implements OnInit {
  @Input('agencyFilter') agencyFilter = '';
  @Input('clientFilter') clientFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';

  @Input('directorateFilter') directorateFilter = '';
  @Input('workerFilter') workerFilter = '';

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

  constructor(
    private shiftsService: ShiftService,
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

  getShifts(){
    this.shiftsService.getPaginatedShiftsByStatus(this.page - 1, this.pageSize, 'AUTHORIZED', this.agencyFilter, this.clientFilter, this.workerFilter, this.startDateFilter, this.endDateFilter).subscribe(
      data => {
        console.log(data);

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
    this.modalService.dismissAll();
    this.router.navigate([`/${this.userType}/shifts/edit/${ref}`]);
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  }

  openBigModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
