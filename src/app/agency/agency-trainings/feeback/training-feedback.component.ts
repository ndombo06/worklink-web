import { TrainingService } from './../../../shared/services/training.service';
import { ActivatedRoute, Router } from '@angular/router';
import {Component, OnInit, ViewEncapsulation} from '@angular/core';


declare var $: any;

@Component({
    selector: 'app-training-feedback',
    templateUrl: './training-feedback.component.html',
    styleUrls: ['./training-feedback.component.css'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class TrainingFeedbackComponent implements OnInit {
  feedback: any;
  sessionId: any;
  contentOverall: number;
  facilityOverall: number;
  methodOverall: number;
  trainerOverall: number;
  skillsOverall: number;
  relevanceOverall: number;


  constructor(
    private trainingService: TrainingService,
    private activateRoute: ActivatedRoute,
  ) {

    this.activateRoute.params.subscribe((params) => {
      this.sessionId = params["id"];

    });

   }

  ngOnInit(): void {

    this.getFeeback();
  }


  getFeeback(){
    this.trainingService.getSessionFeedback(this.sessionId).subscribe(
      data => {
        this.feedback = data;
        var counter = 0;
        this.contentOverall = 0;
        this.facilityOverall = 0;
        this.methodOverall = 0;
        this.trainerOverall = 0;
        this.relevanceOverall = 0;
        this.skillsOverall = 0;

        data.feedbackList.forEach(e => {
          counter +=1;
          this.contentOverall += (e.content??0)*20;
          this.facilityOverall += (e.facility??0)*20;
          this.methodOverall += (e.method??0)*20;
          this.trainerOverall += ((e.trainer??0)*20);

          if(e.isRelevant==true){
          this.relevanceOverall += 100;}
          else {this.relevanceOverall += 0;}

          if(e.skillsDev==true){
          this.skillsOverall += 100;}
          else {this.skillsOverall += 0;}
        });

        if (counter==0 ) counter =1;

        this.contentOverall = this.contentOverall/counter;
        this.facilityOverall = this.facilityOverall/counter;
        this.methodOverall = this.methodOverall/counter;
        this.trainerOverall = this.trainerOverall/counter;
        this.skillsOverall = this.skillsOverall/counter;
        this.relevanceOverall = this.relevanceOverall/counter;


      }
    );
  }


}


