import { Component, OnInit } from "@angular/core";
import { Day } from "src/app/shared/models/day.model";
import { CalendarCreator } from "src/app/shared/services/calendarCreator.service";
@Component({
    selector: "app-calendar",
    templateUrl: "./calendar.component.html",
    styleUrls: ["./calendar.component.less"],
    standalone: false
})
export class CalendarComponent implements OnInit {
  public weekDays: Day[];

  public weekRef =0;
  public year: number;

  public weekDaysName = [];

  constructor(public calendarCreator: CalendarCreator) {}

  ngOnInit(): void {
    this.setWeekDays(this.calendarCreator.getCurrentWeek(this.weekRef));

    this.weekDaysName.push("Mo");
    this.weekDaysName.push("Tu");
    this.weekDaysName.push("We");
    this.weekDaysName.push("Th");
    this.weekDaysName.push("Fr");
    this.weekDaysName.push("Sa");
    this.weekDaysName.push("Su");
  }

  onNextMonth(): void {
    this.weekRef++;
    console.log(this.weekRef);
    this.setWeekDays(this.calendarCreator.getCurrentWeek(this.weekRef));
  }

  onPreviousMonth() : void{
    this.weekRef--;
    this.setWeekDays(this.calendarCreator.getCurrentWeek(this.weekRef));
  }

  private setWeekDays(days: Day[]): void {
    this.weekDays = days;
    this.year = this.weekDays[0].year;
  }
}
