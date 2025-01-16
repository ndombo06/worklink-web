import { Component, ViewChild , Input, OnInit, Output, SimpleChanges, TemplateRef } from '@angular/core';
import { NgForm, ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { environment } from 'src/environments/environment';
import { VehicleReturnComponent } from '../vehicle-return-form/vehicle-return-form.component';
import { VehicleHandOverComponent } from '../vehicle-handover-form/vehicle-handover-form.component';

@Component({
    selector: 'vehicle-complete-modal',
    templateUrl: './vehicle-completed-form.component.html',
    styleUrls: ['./vehicle-completed-form.component.css'],
    standalone: false
})
export class VehicleCompletedComponent implements OnInit {
  @Input('transportStatus') transportStatus = '';
  // @Output() updated = new EventEmitter<boolean>();

  @Input() log: any; // Input for log data


  selectedVehicle: any;
  vehicles: [];
  totalItems: any;
  first: any;
  last: any;
  page: any;
  pageSize: any;
  showin: any;
  bookingDetails: any;
  errorMessage: null;
  handoverData: any = {};
  returnData: any = {};


  constructor(
      private bookingService: VehicleBookingService,
      private modalService: NgbModal,
      private storageService: StorageService,

    ) {}

    ngOnInit(): void {
        // if (changes['transportStatus']) {
        //   this.fetchBookings();
        // }
        console.log("Log Data:",this.log);
        console.log(this.transportStatus);
        this.vehicles = [];
        this.getVehicleBookingStatus();



       }


       getVehicleBookingStatus(){
        this.bookingService.getAgencyLogsByStatus(this.transportStatus,this.storageService.decrypt(localStorage.getItem('agentId')),this.page - 1, this.pageSize, null,null,null, null).subscribe(
          data => {
            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;
            if(this.page * this.pageSize > data.totalElements)
              this.showin = data.totalElements;
            else
              this.showin = this.page * this.pageSize;
            this.vehicles = data.content;
            console.log(this.vehicles);
          }
        );
      }

}
