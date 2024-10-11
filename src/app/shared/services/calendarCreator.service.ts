import { Day } from "../models/day.model";

export class CalendarCreator {
  private currentYear: number;
  private currentMonthIndex: number;
  private currentDay: number;

  constructor() {
    let date = new Date();
    this.currentYear = date.getFullYear();
    this.currentDay = date.getDate();
    this.currentMonthIndex = date.getMonth();
  }

  public getCurrentMonth(): Day[] {

    return this.getMonth(this.currentMonthIndex, this.currentYear);
  }

  public getCurrentWeek(weekRef): Day[] {
    return this.getWeek(weekRef);
  }

  public getMonth(monthIndex: number, year: number): Day[] {
    let days = [];

    let firstday = this.createDay(1, monthIndex, year);

    //create empty days
    for (let i = 1; i < firstday.weekDayNumber; i++) {
      days.push({
        weekDayNumber: i,
        monthIndex: monthIndex,
        year: year,
      } as Day);
    }
    days.push(firstday);
    //

    let countDaysInMonth = new Date(year, monthIndex +1, 0).getDate();
    for (let i = 2; i < countDaysInMonth +1; i++) {
      days.push(this.createDay(i, monthIndex, year));
    }

    return days;
  }

  public getWeek(weekRef: number): Day[] {
    let days = [];
    let firstday = this.getLastMonday(weekRef);
    days.push(firstday);

    for (let i = 1; i < 7; i++) {
      days.push(this.createDay(firstday.number+i, firstday.monthIndex, firstday.year));
    }
    console.log(days);
    return days;
  }



  public getMonthName(monthIndex: number): string {
    switch (monthIndex) {
      case 0:
        return "January";
      case 1:
        return "February";
      case 2:
        return "March";
      case 3:
        return "April";
      case 4:
        return "May";
      case 5:
        return "June";
      case 6:
        return "July";
      case 7:
        return "August";
      case 8:
        return "September";
      case 9:
        return "October";
      case 10:
        return "November";
      case 11:
        return "December";

      default:
        return "|" + monthIndex;
    }
  }

  public getWeekDayName(weekDay: number): string {
    switch (weekDay) {
      case 0:
        return "Sun"; // Sunday
      case 1:
        return "Mon"; // Monday
      case 2:
        return "Tue"; // Tuesday
      case 3:
        return "Wed"; // Wednesday
      case 4:
        return "Thu"; // Thursday
      case 5:
        return "Fri"; // Friday
      case 6:
        return "Sat"; // Saturday

      default:
        return "";
    }
  }

  private createDay(dayNumber: number, monthIndex: number, year: number) {
    let day = new Day();

    day.monthIndex = monthIndex;
    day.month = this.getMonthName(monthIndex);

    day.number = dayNumber;
    day.year = year;

    day.weekDayNumber = new Date(year, monthIndex, dayNumber).getDay();
    day.weekDayName = this.getWeekDayName(day.weekDayNumber);
    return day;
  }

  private getLastMonday(weekRef: number) {

    let day = new Day();

    let currentTimestamp = Date.now();
    const refDateStamp = currentTimestamp + (7 * 24 * 60 * 60 * 1000*weekRef);

    let today = new Date(refDateStamp);
    console.log(weekRef, today);

    const previousMonday = this.getPreviousMonday(today);

    day.monthIndex = previousMonday.getMonth();
    day.month = this.getMonthName(day.monthIndex);

    day.number = previousMonday.getDate();
    day.year = today.getFullYear();

    day.weekDayNumber = previousMonday.getDay();
    day.weekDayName = this.getWeekDayName(day.weekDayNumber);
    return day;
  }

  getPreviousMonday(currentDate: Date): Date {
    const dayOfWeek = currentDate.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const previousMonday = new Date(currentDate);
    previousMonday.setDate(currentDate.getDate() - daysToSubtract);
    return previousMonday;
  }

}
