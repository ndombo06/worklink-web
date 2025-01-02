import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TrainingService } from 'src/app/shared/services/training.service';

@Component({
    selector: 'app-training-settings',
    templateUrl: './training-settings.component.html',
    styleUrls: ['./training-settings.component.css'],
    standalone: false
})
export class TrainingSettingsComponent implements OnInit {
  selectedRole: any;
  permissionsList=[];




  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  userType: any;
  trainings: any;
  agencyId: any;
  agencyTrainings: any;



  constructor(
    private trainingService: TrainingService,
    private authService: AuthService,
    private toast: ToastrService,
    private storageService: StorageService,
  ) {
    this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {
    this.getTrainings();
    this.getAgencyTrainigs();
  }


  checkRole(id){
    if(this.selectedRole?.permissionsIds?.includes(id) || this.permissionsList?.includes(id)){
      console.log("true", id)
     return true;
    }else{
      return false;
    }
  }



    updatePermissions(id){
      this.trainingService.addAgencyTraining(this.agencyId, id).subscribe(
        data => {

          this.toast.success("Updated successfully.")
          this.getAgencyTrainigs();
        }
      );
    }

    getAgencyTrainigs(){
        this.trainingService.getPaginatedAgencyTraining(this.agencyId).subscribe(
        data => {

            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;

            if(this.page * this.pageSize > data.totalElements){
              this.showin = data.totalElements;
            }
            else{
              this.showin = this.page * this.pageSize;
            }
            let array = data;
            array?.sort(function(a, b){
                if(a.name < b.name) { return -1; }
                if(a.name > b.name) { return 1; }
                return 0;
            })

            this.agencyTrainings = array;

            this.agencyTrainings.forEach(e=>{
              this.permissionsList.push(e.id)
            })

        }
      );
    }
    getTrainings(){
        this.trainingService.getPaginatedTraining(0, 2000).subscribe(
        data => {

            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;

            if(this.page * this.pageSize > data.totalElements){
              this.showin = data.totalElements;
            }
            else{
              this.showin = this.page * this.pageSize;
            }
            let array = data.content;
            array.sort(function(a, b){
                if(a.name < b.name) { return -1; }
                if(a.name > b.name) { return 1; }
                return 0;
            })

            this.trainings = array;

        }
      );
    }

}
