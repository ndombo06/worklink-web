import { AgencyService } from './../../../shared/services/agency.service';
import { ClientService } from './../../../shared/services/client.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TrainingService } from 'src/app/shared/services/training.service';

@Component({
    selector: 'app-trainings-list',
    templateUrl: './trainings-list.component.html',
    styleUrls: ['./trainings-list.component.css'],
    standalone: false
})
export class TrainingsListComponent implements OnInit {

  agencyFilter  : string= "";
  trainingFilter  : string= "";
  startDateFilter: string= "";
  endDateFilter: string= "";
  directorateFilter: string= "";

  selectedTab: string = 'new';
  trainings: any;

  page: number =1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  userType: string;
  trainingsManager: any;
  agencyId: any;
  sessionCount: any;

  constructor(
    private toast : ToastrService,
    private clientService : ClientService,
    private trainingService : TrainingService,
    private router: Router,
    private activateRoute: ActivatedRoute,
    private authService: AuthService,
    private storageService: StorageService,

  ) {this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));}

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.trainingsManager = params["manager"]??"self";
       this.getTrainings();
      //  this.getCounters();
    });



  }

  selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }

  getTrainings(){
    this.trainingService.getPaginatedTraining(0,1000).subscribe(
      data => {
        console.table(data.content);
        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.trainings = data.content;
      }
    );
  }


  // getCounters(){
  //   if(this.trainingsManager=='self'){
  //     this.trainingService.getTrainerSessionCount(this.agencyId).subscribe(
  //       data => {
  //         this.sessionCount = data;
  //       }
  //     );
  //   }else{
  //     this.trainingService.getAgencySessionCount(this.agencyId).subscribe(
  //       data => {
  //         this.sessionCount = data;
  //       }
  //     );
  //   }
  // }

  clearFilters(){
    this.agencyFilter     = "";
    this.trainingFilter     = "";
    this.startDateFilter   = "";
    this.endDateFilter   = "";
    this.directorateFilter   = "";
  }

  newPage(){
    this.router.navigate([`/agency/trainings/new/${this.trainingsManager}`]);
 }


  async reloadTab() {
    var ref = this.selectedTab.toString();
    this.selectedTab = "";
    await this.delay(1);
    if(ref){
      console.log("tab change");
      this.selectedTab = ref;
    }
  }

  delay(ms: number) {
    return new Promise( resolve => setTimeout(resolve, ms) );
    }
}
