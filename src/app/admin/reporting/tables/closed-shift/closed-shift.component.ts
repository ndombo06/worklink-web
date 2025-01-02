import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { ShiftService } from 'src/app/shared/services/shift.service';

@Component({
    selector: 'app-closed-shift',
    templateUrl: './closed-shift.component.html',
    styleUrls: ['./closed-shift.component.css'],
    standalone: false
})
export class ClosedShiftComponent implements OnInit {
  //@Input('startDateFilter') startDateFilter = '';
  closedShifts : any = [];
  clients: any;
  userType: string;
  closedShiftFilter: string = "";
  startFilter: string ;
  endFilter: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  shiftInfo: any;

  constructor(
    private agencyService: AgencyService,
    private shiftService: ShiftService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private clientService: ClientService
  ) {
    this.userType = authService.getUserType();
   }

  ngOnInit(): void {
    this.getPaginatedClosedShifts();
  }

  handlePageChange(event) {
    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }
    this.getPaginatedClosedShifts();
  }

  getPaginatedClosedShifts(){
    this.shiftService.getPaginatedShiftsByStatus(this.page - 1, this.pageSize, 'BILLED','', '', '', '', '').subscribe(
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


        this.closedShifts = data.content;
      }
    );
  }


  viewDetails(ref, modal){
    if(ref){
      this.closedShifts.forEach(r => {
        if(r.id == ref){
          this.shiftInfo = r;
        }
      });

      this.openBigModal(modal);
    }
  }

  openBigModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }
}
