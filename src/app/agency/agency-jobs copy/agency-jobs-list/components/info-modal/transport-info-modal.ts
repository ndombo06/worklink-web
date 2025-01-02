import { W } from '@angular/cdk/keycodes';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AssetService } from 'src/app/shared/services/asset.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { JobService } from 'src/app/shared/services/job.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'transport-info-modal',
    templateUrl: './transport-info-modal.html',
    styleUrls: ['./transport-info-modal.css'],
    standalone: false
})
export class TransportInfoModalComponent implements OnInit {
  @Input('teamLeaderView') teamLeaderView = false ;
  @Input() dataFromParent!: string;
  @Input() log: any;
  @Output() updated = new EventEmitter<boolean>();
  currency = environment.currency;

  workers:any;
  // vehicles: any;
  bookedWorkers=[];
  authorizeForm: UntypedFormGroup;
  userType: any;
  riskDoc: any;
  addForm: UntypedFormGroup;
  clientform: UntypedFormGroup;
  extremeRag: Array<String> = ['S','H','M'];
  uploadDoc: boolean = false;
  agencyId: any;
  viewFullDetails: boolean = false;
  mileage: number | null = null;

  //Signature fields

  savedSignature: string | null = null; // Holds the saved signature (data URL)
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;


  //Handover fields

  // Bind the form data
  fuelLevelOut: number = 1; // Default value at 1/4
  fuelLevelIn: number = 1; // Default value at 1/4
  mileageOut: number;
  checkoutItems = {
    babySitter: false,
    spareWheel: false,
    spannerKit: false,
    emergencyTriangle: false
  };

  damageImage: string;  // The URL of the damage image

   // Initialize necessary form data properties for return
   fuelIn: number = 0;
   mileageIn: number = 0;
   returnItems: string = 'string'; // Placeholder, you can replace it with actual return items
   signatureIn: string = 'string'; // Placeholder, replace it with actual signature




  constructor(

    private http: HttpClient,
    private storageService: StorageService,
    private agencyService: AgencyService,
    private assetService: AssetService,
    private transportService: TransportService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private authService: AuthService,
    private clientService: ClientService,
    private workerService: WorkerService,
    private jobsService: JobService,
    private bookingService: VehicleBookingService,
   ) {
    this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {

    // if(this.userType!='client')this.getVehicles();
    // if(this.userType=='agency'&&this.selectedJob.transportStatus!='NEW')this.getWorkers();
    console.log(this.log);
    // this.authorizeForm = this.fb.group({
    //   transportId: [this.log.id, Validators.required],
    //   start: ['', Validators.required],
    //   end: ['', Validators.required],
    //   breakTime: ['', Validators.required],
    // });

    // // this.initForm();
    // this.addForm.disable();

  }

  // Method to handle the Complete Booking button click
  completeBooking() {
    const payload = {
      fuelIn: this.fuelIn,
      id: this.log.id,
      mileageIn: this.mileageIn,
      returnItems: this.returnItems,
      signatureIn: this.signatureIn
    };

      this.bookingService.completeBooking(payload).subscribe(
        (response) => {
          console.log('Booking Completed:', response);
          this.toast.success('Booking completed successfully!');
        },
        (error) => {
          console.error('Error completing booking:', error);
          this.toast.error('There was an error completing the booking!');
        }
      );

      this.closeModal();
      this.refresh();
  }

  // Method to handle form submission
  submitForm() {
    const formData = {
      checkoutItems: this.getCheckoutItems(),
      damageImage: this.damageImage,
      fuelOut: this.fuelLevelOut,
      id: this.log.id,  // Assuming a static ID or it can be dynamic
      mileageOut:this.mileageOut
    };

    this.bookingService.handoverVehicle(formData).subscribe(
      (response) => {
        console.log('Form submitted successfully', response);
        this.toast.success('Form submitted successfully!');
      },
      (error) => {
        console.error('Error submitting form', error);
        this.toast.error('Error submitting the form!');
      }
    );

    this.closeModal();
    this.refresh();
  }

   // Method to gather the selected checkout items
   getCheckoutItems() {
    const items = [];
    if (this.checkoutItems.babySitter) items.push('baby sitter');
    if (this.checkoutItems.spareWheel) items.push('spare wheel');
    if (this.checkoutItems.spannerKit) items.push('spanner kit');
    if (this.checkoutItems.emergencyTriangle) items.push('emergency triangle');
    return items.join(', ');
  }


    // Method for downloading the form as PDF
    downloadPDF() {
      const doc = new jsPDF();
      const formContent = document.getElementById('formContent'); // Get the form content to be captured

      if (formContent) {
        // Convert HTML to canvas (if needed for complex content)
        doc.html(formContent, {
          callback: (doc) => {
            doc.save('vehicle-condition-report.pdf'); // Download the PDF with a name
          },
          x: 10,
          y: 10
        });
      }
      this.closeModal();
    this.refresh();
    }

    // Method to print the form
    printReport() {
      const formContent = document.getElementById('formContent'); // Get the form content to be printed
      if (formContent) {
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(formContent.innerHTML);
        printWindow?.document.close();
        printWindow?.print(); // Open the print dialog
      }

      this.closeModal();
    this.refresh();
    }



  // Method to close the modal (using ng-bootstrap modal service)
  closeModal() {
    this.modalService.dismissAll(); // This closes the modal
  }

  // Method to refresh the form data
  refresh() {
    this.fuelLevelOut = 1; // Reset fuel level slider
    this.mileageOut = 0; // Reset mileage input
    this.checkoutItems = {
      babySitter: false,
      spareWheel: false,
      spannerKit: false,
      emergencyTriangle: false
    }; // Reset checkboxes
    this.damageImage = ''; // Reset damage image URL
  }

  damageItems = [
    { area: '#123 - Diamond Cut/polished Alloy', description: 'Scratch/Scuff >2mm deep >20mm wide', charge: 0 },
    { area: '#084 - Mirror Housing', description: 'Scratch/Scuff 25mm-75mm Paint Damage', charge: 0 },
    { area: '#152 - Bonnet', description: 'Scratch/Scuff 40 - 75mm', charge: 0 }
  ];



  getFuelGradient() {
    // Gradual colors from Red to Green based on the fuel level
    const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#ADFF2F', '#00FF00'];
    const index = Math.min(this.fuelLevelOut, colors.length - 1);
    return `linear-gradient(to right, ${colors.slice(0, index + 1).join(', ')})`;
  }

  // pushBookedWorkers(){
  //   this.transportService.findById(this.selectedJob.id).subscribe(
  //     data => {
  //       this.bookedWorkers = [];
  //       this.selectedJob = data;
  //       // Create list of all bookings
  //       this.selectedJob.transportWorkerSpecList.forEach(ws => {
  //         ws.bookings?.forEach(bks => {
  //           if(!['NEW','APPLIED', 'CANCELLED', 'EXPIRED'].includes(bks.shiftStatus))
  //             this.bookedWorkers.push(bks);
  //         });
  //       });

  //       // Get total vaid bookings

  //       this.selectedJob.transportWorkerSpecList.forEach(ws => {
  //         let count = 0;
  //         ws.bookings?.forEach(bks => {
  //           if(!['NEW','APPLIED', 'CANCELLED', 'EXPIRED'].includes(bks.shiftStatus))
  //             count++;
  //         });
  //         ws.bookingsCount = count;
  //       });
  //     }
  //   );
  // }


  // uploadCompliance(riskDoc){
  //   console.log(this.riskDoc);
  //   if(this.riskDoc.size>=1048576){
  //     this.toast.warning("Maximum upload file size is 1mb")
  //   }
  //   else {
  //   this.transportService.uploadRisk(this.riskDoc,this.selectedJob.id).subscribe(
  //     event => {
  //       if(event instanceof HttpResponse) {
  //       };
  //       this.toast.info("Sucessfully uploaded.");
  //     },
  //   );}
  // }

  toggleTrue(val){
    this.uploadDoc = true;
  }

  toggleView(){
    this.viewFullDetails = !this.viewFullDetails;
  }

  getBookingsArrayzz(r){
    let count = 0;
    r.bookings?.forEach(bks => {
      if(!['NEW','APPLIED', 'CANCELLED', 'EXPIRED'].includes(bks.shiftStatus))
        count++;
    });
    r.bookingsCount = count;

    if(r.numberOfStaff < r.bookingsCount){
      return 0;
    }else{
      return r.numberOfStaff-r.bookingsCount;
    }
  }


  // onChange(event) {
  //   this.riskDoc = event.target.files[0];
  //   this.uploadCompliance(this.riskDoc);
  // }

  openDoc(selectedJo){
    this.workerService.openDoc(selectedJo);
  }


  // getVehicles(){

  //   this.assetService.getAgencyAssets(this.storageService.decrypt(localStorage.getItem('agentId'))??this.selectedJob.agencyId,'VEHICLE',"", 0, 1000).subscribe(
  //     data => {
  //       let array = data.content;
  //       array.sort(function(a, b){
  //           if(a.name < b.name) { return -1; }
  //           if(a.name > b.name) { return 1; }
  //           return 0;
  //       })
  //       this.vehicles = array;
  //     }
  //   );
  // }


  // getWorkers(){
  //     this.agencyService.getLegibleTransportWorkers(this.selectedJob.id).subscribe(
  //       data => {
  //         this.workers = data;
  //       }
  //     );
  // }

  getSpecWorkers(id){
    let woks = this.workers?.filter(wk=>wk.workerSpecId == id);
    return woks==undefined?[]:woks[0]?.workers;
  }


  // bookWorker(specId: number,ele: any) {
  //   this.transportService.bookWorker(ele.target.value, specId).subscribe(
  //     data => {
  //       this.toast.info("Booked worker");
  //       this.pushBookedWorkers();
  //     }
  //   );
  // }


// commitJob() {
//     this.transportService.commitJob(this.selectedJob.id).subscribe(
//       data => {
//         this.toast.info("Job commited and ready for execution");
//         this.updated.emit(true);
//         this.modalService.dismissAll();
//         this.pushBookedWorkers();
//       }
//     );
//   }




  // pickVehicle( ele: any) {
  //   console.log(ele.target.value);
  //   this.transportService.pickVehicle(  ele.target.value, this.selectedJob.id ).subscribe(
  //     data => {
  //       this.toast.info("Vehicle set");
  //       this.selectedJob = data;
  //       this.pushBookedWorkers();
  //     }
  //   );
  // }

  // pickDriver(ele: any) {
  //   this.transportService.pickDriver(ele.target.value, this.selectedJob.id ).subscribe(
  //     data => {
  //       this.toast.info("Driver saved");
  //       this.selectedJob = data;
  //       this.pushBookedWorkers();
  //     }
  //   );
  // }

  // pickTeamLeader(ele: any) {
  //   this.transportService.pickTeamLeader(ele.target.value, this.selectedJob.id ).subscribe(
  //     data => {
  //       this.toast.info("Team leader selected");
  //       this.selectedJob = data;
  //       this.pushBookedWorkers();
  //     }
  //   );
  // }


  authorizeJob(form: UntypedFormGroup){
    if(form.valid){
      this.transportService.authorizeTransport(form.value).subscribe(
        resp => {
          this.modalService.dismissAll();
          this.toast.success('Job authorized successfuly');
          this.updated.emit(true);
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }





  // approveJobApplication(id){
  //   this.jobsService.approveAppliedJob(id).subscribe(data => {
  //     this.toast.success("Approved");
  //     this.pushBookedWorkers();
  //    });
  // }

  // rejectJobApplication(id){
  //   this.jobsService.rejectAppliedJob(id).subscribe(data => {this.toast.success("Rejected");
  //   this.pushBookedWorkers();
  //   });
  // }

  // removeBooking(id){
  //   this.jobsService.rejectAppliedJob(id).subscribe(data => {
  //     this.toast.success("Rejected");
  //     this.pushBookedWorkers();
  //    });
  // }

  openModal(modal) {
    this.modalService.dismissAll();
    this.modalService.open(modal, {centered: true, size: 'lg'})
  }

  closeModals(){
    this.modalService.dismissAll();
  };

  // initForm(){
  //   this.addForm = this.fb.group({
  //     transportLegibleAgencyIds : [""],
  //     pickupDirectorateId : [],
  //     id : [],
  //     version: [],
  //     agencyId : [""],
  //     clientId : [""],
  //     dateTimeRequired : ["", Validators.required],
  //     destination : ["", Validators.required],
  //     destinationContactNumber : [""],
  //     destinationPostCode : ["", Validators.required],
  //     escortServiceRisk : [],
  //     passengerAdditionalRisks : [],
  //     wardEscort   : [""],
  //     areStaffEscortingPatient   : ["",Validators.required],
  //     patientMedication   : ["",Validators.required],
  //     pmeds   : [""],
  //     disclaimer   : ["", Validators.required],
  //     isPassengerAwareOfTransport : ['', Validators.required],
  //     passengerGender : ["", Validators.required],
  //     physicalAggression : [],
  //     verballyAggressive : [],
  //     assaultStaffDesc : [""],
  //     selfNeglect : [""],
  //     selfNeglectDesc : [""],
  //     selfHarmDesc : [""],
  //     physicalAggressionDesc : [""],
  //     verballyAggressiveDesc : [""],
  //     absconsionRiskDesc : [""],
  //     genderIssuesDesc : [""],
  //     racialIssuesDesc : [""],
  //     sexuallyInappropriateDesc : [""],
  //     mentalHealthStatus : ["", Validators.required],
  //     specialRequests : [],
  //     patientName : ["", Validators.required],
  //     sexuallyInappropriate : [],
  //     selfHarm : [],
  //     reasonsForRestrains : [],
  //     reasonForTransport : ["",Validators.required],
  //     passengerRequiresRestraints : ["", Validators.required],
  //     pickupLocationContactNumber : [],
  //     pickupPostCode : ["", Validators.required],
  //     assaultStaff : [],
  //     absconsionRisk: [],
  //     otherRisks: [],
  //     otherMobilityIssues: [],
  //     mobilityIssues: [],
  //     transportWorkerSpecList : this.fb.array([
  //       this.fb.group({
  //         assignmentCode : ["1", Validators.required],
  //         gender : ["NO_PREFERENCE"],
  //         numberOfStaff : ["0",Validators.required],
  //      }),
  //       this.fb.group({
  //         assignmentCode : ["2", Validators.required],
  //         gender : ["NO_PREFERENCE"],
  //         numberOfStaff : ["0",Validators.required],
  //      }),
  //       this.fb.group({
  //         assignmentCode : ["32", Validators.required],
  //         gender : ["NO_PREFERENCE"],
  //         numberOfStaff : ["0",Validators.required],
  //      }),
  //    ]),
  //   mha:[],
  //   pcaddress:["",Validators.required],
  //   pcemail:["",[Validators.required,, Validators.email]],
  //   pcbusiness:[],
  //   pward:[],
  //   pname:["",Validators.required],
  //   pdob:["",Validators.required],
  //   walk:["",Validators.required],
  //   walkInfo:[""],
  //   nhs:[],
  //   diagnosis:[],
  //   dname:[""],
  //   dbusiness:[],
  //   dward:[],
  //   dcontact:[],
  //   demail:[, Validators.email],
  //   bpostCode:[],
  //   genderIssues:[],
  //   racialIssues:[],
  //   medication:[],
  //   physicalHealth:[],
  //   rapidTranq:[],
  //   infectionControl:[],
  //   covid:[],
  //   offerFood:[],
  //   allergies:[],
  //   submittedBy:[],
  //   semail:["",Validators.required],
  //   sphone:[],
  //   porderNum:[],
  //   sbsCode:[],
  //   bname:["",Validators.required],
  //   baddress:[],
  //   binvoice:[],
  //   bphone:[],
  //   bemail:["",Validators.required, Validators.email],
  //   authority:[],
  //   });



  //   this.formFromJson();
  // }





  // newClient( ){
  //   if(this.clientform.valid)
  //     this.clientService.createClient(this.clientform.value).subscribe(
  //       resp => { this.toast.success('Client Added Successfully');}
  //     );
  //   else
  //     this.toast.warning('Missing Required Info.');
  // }




  // formFromJson(){
  //   if (this.selectedJob != null) {
  //     this.addForm.patchValue(this.selectedJob);
  //  }
  // }

  // acceptJob(saveClient){


  //   if(this.selectedJob){
  //     this.jobsService.acceptJob(this.selectedJob.id, this.agencyId).subscribe(
  //       resp => {
  //         this.updated.emit(true);
  //         this.modalService.dismissAll();
  //         this.toast.success('Job Accepted Successfully');
  //       }
  //     );
  //   }
  //   else{
  //     this.toast.warning('Missing Required Info');
  //   }


  // }



  onSubmit() {
    if (this.addForm.valid) {
      // Here, the form values will automatically populate the form controls
      console.log('Form Submitted', this.addForm.value)
    } else {
      console.log('Form is invalid');
    }
  }

  // Open the modal
openSignatureModal(modal: any) {
  this.modalService.open(modal, { size: 'lg', centered: true }).result.then(
    (result) => {
      console.log(`Closed with: ${result}`);
    },
    (reason) => {
      console.log(`Dismissed: ${reason}`);
    }
  );

  setTimeout(() => this.initializeCanvas(), 0); // Ensure canvas is initialized
}

// Initialize canvas for drawing
initializeCanvas() {
  const canvas = document.getElementById('signatureCanvas') as HTMLCanvasElement;
  this.canvasContext = canvas.getContext('2d');
  if (!this.canvasContext) return;

  canvas.addEventListener('mousedown', this.startDrawing.bind(this));
  canvas.addEventListener('mousemove', this.draw.bind(this));
  canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
  canvas.addEventListener('mouseleave', this.stopDrawing.bind(this));
}

// Start drawing
startDrawing(event: MouseEvent) {
  if (!this.canvasContext) return;
  this.drawing = true;
  this.canvasContext.beginPath();
  this.canvasContext.moveTo(
    event.offsetX,
    event.offsetY
  );
}

// Draw on the canvas
draw(event: MouseEvent) {
  if (!this.canvasContext || !this.drawing) return;
  this.canvasContext.lineTo(
    event.offsetX,
    event.offsetY
  );
  this.canvasContext.strokeStyle = 'black';
  this.canvasContext.lineWidth = 2;
  this.canvasContext.stroke();
}

// Stop drawing
stopDrawing() {
  this.drawing = false;
}

// Clear signature
clearSignature() {
  if (!this.canvasContext) return;
  this.canvasContext.clearRect(0, 0, 500, 200);
}

// Save signature
saveSignature(modal: any) {
  const canvas = document.getElementById('signatureCanvas') as HTMLCanvasElement;
  this.savedSignature = canvas.toDataURL('image/png'); // Save as data URL
  modal.close(); // Close the modal
}

}
