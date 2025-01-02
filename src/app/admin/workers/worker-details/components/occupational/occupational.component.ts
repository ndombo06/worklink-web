import { HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { FileService } from 'src/app/shared/services/file.service';
import { FormsService } from 'src/app/shared/services/forms.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { WorkerService } from 'src/app/shared/services/worker.service';

@Component({
    selector: 'app-occupational',
    templateUrl: './occupational.component.html',
    styleUrls: ['./occupational.component.css'],
    standalone: false
})
export class OccupationalComponent implements OnInit {
  worker: any;
  countries: { name: string; code: string; }[];
  restriction: boolean;
  dbs: boolean;
  interview: boolean;
  sanctions: boolean;
  confidential: boolean;
  dbscert: boolean;
  offenses: boolean;
  related: boolean;
  addOccupationalForm: UntypedFormGroup;
  workerId: any;
  journeyForms: [UntypedFormGroup];
  signedDoc: any;
  uploadedSig: boolean;
  uploadedVar: boolean;
  uploadedTb: boolean;
  uploadedRub: boolean;
  uploadedHepb: boolean;
  uploadedHepbs: boolean;
  uploadedHepc: boolean;
  uploadedHiv: boolean;
  occupationalDetails: any;
  agencyId: any;

  constructor(
    private activateRoute: ActivatedRoute,
    private workerService: WorkerService,
    private toast: ToastrService,
    private fileService: FileService,
    private fb: UntypedFormBuilder,
    private formsService: FormsService,
    private storageService: StorageService
  ) {
    this.addOccupationalForm =  this.fb.group({
      title: [],
      lastname: [],
      firstname: [],
      preferredName: [],
      nationality: [],
      dob: [],
      address: [],
      email: [],
      phone: [],
      disability: [],
      disabilityRes: [],
      disabilityByWork: [],
      disabilityByWorkRes: [],
      currentTreatment: [],
      currentTreatmentRes: [],
      assistance: [],
      assistanceRes: [],
      mrsa: [],
      mrsaDate: [],
      cdiff: [],
      cdiffDate: [],
      chickenpox: [],
      chickenpoxDate: [],
      bbv: [],
      bbvDate: [],
      travelled: [],
      bcg: [],
      bcgDate: [],
      cough: [],
      weight: [],
      fever: [],
      tb: [],
      tbcRes: [],
      tripleVac: [],
      tripleVacDate: [],
      polio: [],
      polioDate: [],
      tetanus: [],
      tetanusDate: [],
      hepb: [],
      c1: [],
      c2: [],
      c3: [],
      b1: [],
      b2: [],
      b3: [],
      varUp: [],
      tbUp: [],
      rubUp: [],
      hepbUP: [],
      hepbsUp: [],
      hepcUp: [],
      hivUp: [],
      exposure: [],
      consent: [],
      copy: [],
      fullname: [],
      sigUp: [],
      workerId: [],
      agencyId: [],
      sigDate: [],
      comment: [],
      status: [],
      journeys : this.fb.array([
        this.fb.group({
         id : [],
         country : [],
         code : [],
         from : [],
         to : [],
         occupationalId : [],
       })
    ]),
  })

  }


  get journeyArray() {
    return <UntypedFormArray>this.addOccupationalForm.get('journeys');
  }


  ngOnInit(): void {
    // this.workerId = this.storageService.decrypt(localStorage.getItem('workerId'));

    this.activateRoute.params.subscribe((params) => {
      this.workerId = params["id"]
    });
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
    if(!this.agencyId){
      this.activateRoute.params.subscribe((params) => {
        this.agencyId = params["agencyId"];
      });

    }


    this.getOccupational();
    console.log("wiii");
    this.getWorker();
    this.setCoutries();
  }

  getWorker(){

    this.workerService.getWorkerById(this.workerId).subscribe(
      data => {
        this.worker = data;

      }
    );
  }





  getOccupational(){
    this.formsService.getAgencyWorkerOccupational(this.workerId, this.agencyId).subscribe(
      data => {
        this.getJourneys(data.journeys);
        this.occupationalDetails = data;
        console.log(this.occupationalDetails);
        this.addOccupationalForm =  this.fb.group({
          id: [data.id],
          title: [data.title],
          lastname: [this.worker?.lastname],
          firstname: [this.worker?.firstname],
          preferredName: [data.preferredName],
          nationality: [data.nationality],
          dob: [this.worker?.dob],
          address: [data.address],
          email: [this.worker?.email],
          phone: [data.phone],
          disability: [data.disability],
          disabilityRes: [data.disabilityRes],
          disabilityByWork: [data.disabilityByWork],
          disabilityByWorkRes: [data.disabilityByWorkRes],
          currentTreatment: [data.currentTreatment],
          currentTreatmentRes: [data.currentTreatmentRes],
          assistance: [data.assistance],
          assistanceRes: [data.assistanceRes],
          mrsa: [data.mrsa],
          mrsaDate: [data.mrsaDate],
          cdiff: [data.cdiff],
          cdiffDate: [data.cdiffDate],
          chickenpox: [data.chickenpox],
          chickenpoxDate: [data.chickenpoxDate],
          bbv: [data.bbv],
          bbvDate: [data.bbvDate],
          travelled: [data.travelled],
          bcg: [data.bcg],
          bcgDate: [data.bcgDate],
          cough: [data.cough],
          weight: [data.weight],
          fever: [data.fever],
          tb: [data.tb],
          tbcRes: [data.tbcRes],
          tripleVac: [data.tripleVac],
          tripleVacDate: [data.tripleVacDate],
          polio: [data.polio],
          polioDate: [data.polioDate],
          tetanus: [data.tetanus],
          tetanusDate: [data.tetanusDate],
          hepb: [data.hepb],
          c1: [data.c1],
          c2: [data.c2],
          c3: [data.c3],
          b1: [data.b1],
          b2: [data.b2],
          b3: [data.b3],
          varUp: [data.varUp],
          tbUp: [data.tbUp],
          rubUp: [data.rubUp],
          hepbUP: [data.hepbUP],
          hepbsUp: [data.hepbsUp],
          hepcUp: [data.hepcUp],
          hivUp: [data.hivUp],
          exposure: [data.exposure],
          consent: [data.consent],
          copy: [data.copy],
          fullname: [data.fullname],
          sigUp: [data.sigUp],
          workerId: [data.workerId],
          agencyId: [data.agencyId],
          sigDate: [data.sigDate],
          comment: [data.comment],
          status: [data.status],
          visited : this.fb.array(this.journeyForms),
        })
        // this.addOccupationalForm.value.firstname = this.worker?.firstname;
        // this.addOccupationalForm.value.lastname = this.worker?.lastname;
        console.log(this.addOccupationalForm.value);


      }
    );
  }


  getJourneys(data){
    this.journeyForms = null;

    data?.forEach(data => {

      if(this.journeyForms==null){
        this.journeyForms= [this.fb.group({
          id : [],
          country : [],
          code : [],
          from : [],
          to : [],
          occupationalId : [],
        })];
      }else{
        this.journeyForms.push(this.fb.group({
          id : [],
          country : [],
          code : [],
          from : [],
          to : [],
          occupationalId : [],
        }));
      }

    });

    if(this.journeyForms==null){
      this.journeyForms= [this.fb.group({
        id : [],
        country : [],
        code : [],
        from : [],
        to : [],
        occupationalId : [],
      })];
    }

    return this.journeyForms;
  }



  addWorkerOccupational(form: UntypedFormGroup, submit?){


    if(submit=='accept'){
      form.value.status = 'APPROVED';
    }else{
      form.value.status = 'REJECTED';
    }


    console.log(form);
    form.value.serviceId = 1;
    if(form.valid){
      form.value.workerId =this.workerId ;
      form.value.agencyId =this.agencyId ;

      this.formsService.updateWorkerOccupational(form.value).subscribe(
        resp => {
          this.toast.success('Worker Occupational Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }




  setYes(title){
    if(title=='restriction'){this.restriction = true}
    if(title=='dbs'){this.dbs = true}
    if(title=='interview'){this.interview = true}
    if(title=='sanctions'){this.sanctions = true}
    if(title=='sanctions'){this.sanctions = true}
    if(title=='confidential'){this.confidential = true}
    if(title=='dbscert'){this.dbscert = true}
    if(title=='offences'){this.offenses = true}
    if(title=='related'){this.related = true}

  }

  resetYes(title){
    if(title=='restriction'){this.restriction = false}
    if(title=='dbs'){this.dbs = false}
    if(title=='interview'){this.interview = false}
    if(title=='confidential'){this.confidential = false}
    if(title=='dbscert'){this.dbscert = false}
    if(title=='offences'){this.offenses = false}
    if(title=='related'){this.related = false}

  }



  addJourney(){

    this.journeyArray.push(this.fb.group({
      id:[],
      name:[],
      qualification:[],
      start:[],
      end:[],
      workerApplicationId:[],
    }));



}

removeJourney(i: number) {
  this.journeyArray.removeAt(i);
}



setCoutries(){
  this.countries =
  [
    {"name": "Afghanistan", "code": "AF"},
    {"name": "land Islands", "code": "AX"},
    {"name": "Albania", "code": "AL"},
    {"name": "Algeria", "code": "DZ"},
    {"name": "American Samoa", "code": "AS"},
    {"name": "AndorrA", "code": "AD"},
    {"name": "Angola", "code": "AO"},
    {"name": "Anguilla", "code": "AI"},
    {"name": "Antarctica", "code": "AQ"},
    {"name": "Antigua and Barbuda", "code": "AG"},
    {"name": "Argentina", "code": "AR"},
    {"name": "Armenia", "code": "AM"},
    {"name": "Aruba", "code": "AW"},
    {"name": "Australia", "code": "AU"},
    {"name": "Austria", "code": "AT"},
    {"name": "Azerbaijan", "code": "AZ"},
    {"name": "Bahamas", "code": "BS"},
    {"name": "Bahrain", "code": "BH"},
    {"name": "Bangladesh", "code": "BD"},
    {"name": "Barbados", "code": "BB"},
    {"name": "Belarus", "code": "BY"},
    {"name": "Belgium", "code": "BE"},
    {"name": "Belize", "code": "BZ"},
    {"name": "Benin", "code": "BJ"},
    {"name": "Bermuda", "code": "BM"},
    {"name": "Bhutan", "code": "BT"},
    {"name": "Bolivia", "code": "BO"},
    {"name": "Bosnia and Herzegovina", "code": "BA"},
    {"name": "Botswana", "code": "BW"},
    {"name": "Bouvet Island", "code": "BV"},
    {"name": "Brazil", "code": "BR"},
    {"name": "British Indian Ocean Territory", "code": "IO"},
    {"name": "Brunei Darussalam", "code": "BN"},
    {"name": "Bulgaria", "code": "BG"},
    {"name": "Burkina Faso", "code": "BF"},
    {"name": "Burundi", "code": "BI"},
    {"name": "Cambodia", "code": "KH"},
    {"name": "Cameroon", "code": "CM"},
    {"name": "Canada", "code": "CA"},
    {"name": "Cape Verde", "code": "CV"},
    {"name": "Cayman Islands", "code": "KY"},
    {"name": "Central African Republic", "code": "CF"},
    {"name": "Chad", "code": "TD"},
    {"name": "Chile", "code": "CL"},
    {"name": "China", "code": "CN"},
    {"name": "Christmas Island", "code": "CX"},
    {"name": "Cocos (Keeling) Islands", "code": "CC"},
    {"name": "Colombia", "code": "CO"},
    {"name": "Comoros", "code": "KM"},
    {"name": "Congo", "code": "CG"},
    {"name": "Congo, The Democratic Republic of the", "code": "CD"},
    {"name": "Cook Islands", "code": "CK"},
    {"name": "Costa Rica", "code": "CR"},
    {"name": "Cote D'Ivoire", "code": "CI"},
    {"name": "Croatia", "code": "HR"},
    {"name": "Cuba", "code": "CU"},
    {"name": "Cyprus", "code": "CY"},
    {"name": "Czech Republic", "code": "CZ"},
    {"name": "Denmark", "code": "DK"},
    {"name": "Djibouti", "code": "DJ"},
    {"name": "Dominica", "code": "DM"},
    {"name": "Dominican Republic", "code": "DO"},
    {"name": "Ecuador", "code": "EC"},
    {"name": "Egypt", "code": "EG"},
    {"name": "El Salvador", "code": "SV"},
    {"name": "Equatorial Guinea", "code": "GQ"},
    {"name": "Eritrea", "code": "ER"},
    {"name": "Estonia", "code": "EE"},
    {"name": "Ethiopia", "code": "ET"},
    {"name": "Falkland Islands (Malvinas)", "code": "FK"},
    {"name": "Faroe Islands", "code": "FO"},
    {"name": "Fiji", "code": "FJ"},
    {"name": "Finland", "code": "FI"},
    {"name": "France", "code": "FR"},
    {"name": "French Guiana", "code": "GF"},
    {"name": "French Polynesia", "code": "PF"},
    {"name": "French Southern Territories", "code": "TF"},
    {"name": "Gabon", "code": "GA"},
    {"name": "Gambia", "code": "GM"},
    {"name": "Georgia", "code": "GE"},
    {"name": "Germany", "code": "DE"},
    {"name": "Ghana", "code": "GH"},
    {"name": "Gibraltar", "code": "GI"},
    {"name": "Greece", "code": "GR"},
    {"name": "Greenland", "code": "GL"},
    {"name": "Grenada", "code": "GD"},
    {"name": "Guadeloupe", "code": "GP"},
    {"name": "Guam", "code": "GU"},
    {"name": "Guatemala", "code": "GT"},
    {"name": "Guernsey", "code": "GG"},
    {"name": "Guinea", "code": "GN"},
    {"name": "Guinea-Bissau", "code": "GW"},
    {"name": "Guyana", "code": "GY"},
    {"name": "Haiti", "code": "HT"},
    {"name": "Heard Island and Mcdonald Islands", "code": "HM"},
    {"name": "Holy See (Vatican City State)", "code": "VA"},
    {"name": "Honduras", "code": "HN"},
    {"name": "Hong Kong", "code": "HK"},
    {"name": "Hungary", "code": "HU"},
    {"name": "Iceland", "code": "IS"},
    {"name": "India", "code": "IN"},
    {"name": "Indonesia", "code": "ID"},
    {"name": "Iran, Islamic Republic Of", "code": "IR"},
    {"name": "Iraq", "code": "IQ"},
    {"name": "Ireland", "code": "IE"},
    {"name": "Isle of Man", "code": "IM"},
    {"name": "Israel", "code": "IL"},
    {"name": "Italy", "code": "IT"},
    {"name": "Jamaica", "code": "JM"},
    {"name": "Japan", "code": "JP"},
    {"name": "Jersey", "code": "JE"},
    {"name": "Jordan", "code": "JO"},
    {"name": "Kazakhstan", "code": "KZ"},
    {"name": "Kenya", "code": "KE"},
    {"name": "Kiribati", "code": "KI"},
    {"name": "Korea, Democratic People's Republic of", "code": "KP"},
    {"name": "Korea, Republic of", "code": "KR"},
    {"name": "Kuwait", "code": "KW"},
    {"name": "Kyrgyzstan", "code": "KG"},
    {"name": "Lao People's Democratic Republic", "code": "LA"},
    {"name": "Latvia", "code": "LV"},
    {"name": "Lebanon", "code": "LB"},
    {"name": "Lesotho", "code": "LS"},
    {"name": "Liberia", "code": "LR"},
    {"name": "Libyan Arab Jamahiriya", "code": "LY"},
    {"name": "Liechtenstein", "code": "LI"},
    {"name": "Lithuania", "code": "LT"},
    {"name": "Luxembourg", "code": "LU"},
    {"name": "Macao", "code": "MO"},
    {"name": "Macedonia, The Former Yugoslav Republic of", "code": "MK"},
    {"name": "Madagascar", "code": "MG"},
    {"name": "Malawi", "code": "MW"},
    {"name": "Malaysia", "code": "MY"},
    {"name": "Maldives", "code": "MV"},
    {"name": "Mali", "code": "ML"},
    {"name": "Malta", "code": "MT"},
    {"name": "Marshall Islands", "code": "MH"},
    {"name": "Martinique", "code": "MQ"},
    {"name": "Mauritania", "code": "MR"},
    {"name": "Mauritius", "code": "MU"},
    {"name": "Mayotte", "code": "YT"},
    {"name": "Mexico", "code": "MX"},
    {"name": "Micronesia, Federated States of", "code": "FM"},
    {"name": "Moldova, Republic of", "code": "MD"},
    {"name": "Monaco", "code": "MC"},
    {"name": "Mongolia", "code": "MN"},
    {"name": "Montenegro", "code": "ME"},
    {"name": "Montserrat", "code": "MS"},
    {"name": "Morocco", "code": "MA"},
    {"name": "Mozambique", "code": "MZ"},
    {"name": "Myanmar", "code": "MM"},
    {"name": "Namibia", "code": "NA"},
    {"name": "Nauru", "code": "NR"},
    {"name": "Nepal", "code": "NP"},
    {"name": "Netherlands", "code": "NL"},
    {"name": "Netherlands Antilles", "code": "AN"},
    {"name": "New Caledonia", "code": "NC"},
    {"name": "New Zealand", "code": "NZ"},
    {"name": "Nicaragua", "code": "NI"},
    {"name": "Niger", "code": "NE"},
    {"name": "Nigeria", "code": "NG"},
    {"name": "Niue", "code": "NU"},
    {"name": "Norfolk Island", "code": "NF"},
    {"name": "Northern Mariana Islands", "code": "MP"},
    {"name": "Norway", "code": "NO"},
    {"name": "Oman", "code": "OM"},
    {"name": "Pakistan", "code": "PK"},
    {"name": "Palau", "code": "PW"},
    {"name": "Palestinian Territory, Occupied", "code": "PS"},
    {"name": "Panama", "code": "PA"},
    {"name": "Papua New Guinea", "code": "PG"},
    {"name": "Paraguay", "code": "PY"},
    {"name": "Peru", "code": "PE"},
    {"name": "Philippines", "code": "PH"},
    {"name": "Pitcairn", "code": "PN"},
    {"name": "Poland", "code": "PL"},
    {"name": "Portugal", "code": "PT"},
    {"name": "Puerto Rico", "code": "PR"},
    {"name": "Qatar", "code": "QA"},
    {"name": "Reunion", "code": "RE"},
    {"name": "Romania", "code": "RO"},
    {"name": "Russian Federation", "code": "RU"},
    {"name": "RWANDA", "code": "RW"},
    {"name": "Saint Helena", "code": "SH"},
    {"name": "Saint Kitts and Nevis", "code": "KN"},
    {"name": "Saint Lucia", "code": "LC"},
    {"name": "Saint Pierre and Miquelon", "code": "PM"},
    {"name": "Saint Vincent and the Grenadines", "code": "VC"},
    {"name": "Samoa", "code": "WS"},
    {"name": "San Marino", "code": "SM"},
    {"name": "Sao Tome and Principe", "code": "ST"},
    {"name": "Saudi Arabia", "code": "SA"},
    {"name": "Senegal", "code": "SN"},
    {"name": "Serbia", "code": "RS"},
    {"name": "Seychelles", "code": "SC"},
    {"name": "Sierra Leone", "code": "SL"},
    {"name": "Singapore", "code": "SG"},
    {"name": "Slovakia", "code": "SK"},
    {"name": "Slovenia", "code": "SI"},
    {"name": "Solomon Islands", "code": "SB"},
    {"name": "Somalia", "code": "SO"},
    {"name": "South Africa", "code": "ZA"},
    {"name": "South Georgia and the South Sandwich Islands", "code": "GS"},
    {"name": "Spain", "code": "ES"},
    {"name": "Sri Lanka", "code": "LK"},
    {"name": "Sudan", "code": "SD"},
    {"name": "Suriname", "code": "SR"},
    {"name": "Svalbard and Jan Mayen", "code": "SJ"},
    {"name": "Swaziland", "code": "SZ"},
    {"name": "Sweden", "code": "SE"},
    {"name": "Switzerland", "code": "CH"},
    {"name": "Syrian Arab Republic", "code": "SY"},
    {"name": "Taiwan, Province of China", "code": "TW"},
    {"name": "Tajikistan", "code": "TJ"},
    {"name": "Tanzania, United Republic of", "code": "TZ"},
    {"name": "Thailand", "code": "TH"},
    {"name": "Timor-Leste", "code": "TL"},
    {"name": "Togo", "code": "TG"},
    {"name": "Tokelau", "code": "TK"},
    {"name": "Tonga", "code": "TO"},
    {"name": "Trinidad and Tobago", "code": "TT"},
    {"name": "Tunisia", "code": "TN"},
    {"name": "Turkey", "code": "TR"},
    {"name": "Turkmenistan", "code": "TM"},
    {"name": "Turks and Caicos Islands", "code": "TC"},
    {"name": "Tuvalu", "code": "TV"},
    {"name": "Uganda", "code": "UG"},
    {"name": "Ukraine", "code": "UA"},
    {"name": "United Arab Emirates", "code": "AE"},
    {"name": "United Kingdom", "code": "GB"},
    {"name": "United States", "code": "US"},
    {"name": "United States Minor Outlying Islands", "code": "UM"},
    {"name": "Uruguay", "code": "UY"},
    {"name": "Uzbekistan", "code": "UZ"},
    {"name": "Vanuatu", "code": "VU"},
    {"name": "Venezuela", "code": "VE"},
    {"name": "Viet Nam", "code": "VN"},
    {"name": "Virgin Islands, British", "code": "VG"},
    {"name": "Virgin Islands, U.S.", "code": "VI"},
    {"name": "Wallis and Futuna", "code": "WF"},
    {"name": "Western Sahara", "code": "EH"},
    {"name": "Yemen", "code": "YE"},
    {"name": "Zambia", "code": "ZM"},
    {"name": "Zimbabwe", "code": "ZW"}
    ];
}


track(item: any, index: number) {
  return index;
}

onChange(event) {
  this.signedDoc = event.target.files[0];
}

uploadSignature(){
  this.fileService.uploadOccupationalSignature(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.getOccupational();
      this.uploadedSig = true;
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}

uploadVar(){
  this.fileService.uploadVar(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.uploadedVar = true;
      this.getOccupational();
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}
uploadTb(){
  this.fileService.uploadTb(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.getOccupational();
      this.uploadedTb = true;
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}

uploadRub(){
  this.fileService.uploadRub(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.getOccupational();
      this.uploadedRub = true;
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}

uploadHepb(){
  this.fileService.uploadHepb(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.getOccupational();
      this.uploadedHepb = true;
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}
uploadHepbs(){
  this.fileService.uploadHepbs(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.uploadedHepbs = true;
      this.getOccupational();
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}
uploadHepc(){
  this.fileService.uploadHepc(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.uploadedHepc = true;
      this.getOccupational();
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}
uploadHiv(){
  this.fileService.uploadHiv(this.signedDoc, this.storageService.decrypt(localStorage.getItem('workerId'))).subscribe(
    event => {
      if(event instanceof HttpResponse) {

      };
      this.uploadedHiv = true;
      this.getOccupational();
      this.toast.info("Sucessfully uploaded.");

    },
    (err) => {

      if(err.status == 0){
        this.toast.error('Network Connection Failure');
      }
      else if(err.error?.message){
        this.toast.error(err.error.message);
      }
      else if(err.error?.error?.message){
        this.toast.error(err.error.error.message);
      }else if(err.status == 500){
        this.toast.error('Internal Server Error')
      }
      else{
        this.toast.error('Request Failed: ' + err.status);
      }
    }, () => {

    }
  );
}

}
