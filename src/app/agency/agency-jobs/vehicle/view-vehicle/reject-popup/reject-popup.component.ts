import { Component, OnInit } from '@angular/core';
import { Inject } from '@angular/core';
import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { ToastrService } from 'ngx-toastr';
import { TransportService } from 'src/app/shared/services/transport.service';

@Component({
  selector: 'app-reject-popup',
  templateUrl: './reject-popup.component.html',
  styleUrls: ['./reject-popup.component.css']
})
export class RejectPopupComponent  {
  comment: null;

  constructor(
    public dialogRef: MatDialogRef<RejectPopupComponent>,
      private transportService: TransportService,
      private toast : ToastrService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    console.log(data);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  approveVehicle(){
    this.transportService.approveVehicle(this.data.id).subscribe(
      data => {
        this.toast.success("Vehicle approved");

      }
    );
  }

  rejectVehicle(){
    if(this.comment==null) return this.toast.warning("Enter comment")
    this.transportService.rejectVehicle(this.data.id, this.comment).subscribe(
      data => {
        this.toast.success("Vehicle rejected");
        this.onClose();
      }
    );
  }

}
