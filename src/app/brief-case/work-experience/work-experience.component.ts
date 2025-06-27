import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-work-experience',
  imports: [CommonModule, ButtonModule, RouterModule],
  templateUrl: './work-experience.component.html',
  styleUrl: './work-experience.component.css'
})
export class WorkExperienceComponent {
DateStartSupportCustomer: Date = new Date(2020,0,1);
DateEndSupportCustomer: Date = new Date(2024,9,1);
TimeInSupportCustomer: { years: number, months: number } = {years: 0, months: 0};

DateStartProgrammer: Date = new Date(2024,9,1);
TimeInProgrammer: {years: number, months: number} = {years: 0, months: 0};

DateNow: Date = new Date();

constructor(private router: Router) {}

RunDashboard() {
  this.router.navigate(['/Dashboard']);
}

ngOnInit(){
  this.TimeInSupportCustomer = this.GetDifferenceYearAndMonth(this.DateStartSupportCustomer, this.DateEndSupportCustomer);
  this.TimeInProgrammer = this.GetDifferenceYearAndMonth(this.DateStartProgrammer, this.DateNow);
}

GetDifferenceYearAndMonth(DateStart: Date, DateEnd: Date): { years: number, months: number } {
  let year = DateEnd.getFullYear() - DateStart.getFullYear();
  let month = DateEnd.getMonth() - DateStart.getMonth();

  if (month < 0) {
    year--;
    month += 12;
  }

  if (month === 12) {
    year++;
    month = 0;
  }

  return { years: year, months: month };
}
}
