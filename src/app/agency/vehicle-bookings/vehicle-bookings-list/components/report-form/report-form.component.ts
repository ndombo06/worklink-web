import { Component } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-report-form',
    templateUrl: './report-form.component.html',
    styleUrls: ['./report-form.component.css'],
    standalone: false
})
export class ReportFormComponent {
  companyName = environment.appName;

  report = {
    customer: 'Vin Petrol',
    regNumber: 'MC73TDX',
    vehicleType: '208 1.2 Mazda CX5',
    rentalAgreement: 'KLW-051524',
    fuelLevel: 2,
    fuelType: 'Petrol',
    mileageOut: null,
    date: '06/12/2024',
    damageInfo: [
      { area: '#123 - Diamond Cut/Polished Alloy', description: 'Scratch/Scuff >2mm deep >20mm wide' },
      { area: '#084 - Mirror Housing', description: 'Scratch/Scuff 25mm-75mm Paint Damage' },
      { area: '#152 - Bonnet', description: 'Scratch/Scuff 40 - 75mm' },
    ],
  };

  checkOutItems = [
    { id: 'babySitter', name: 'Baby sitter', checked: false },
    { id: 'spareWheel', name: 'Spare wheel', checked: false },
    { id: 'spannerKit', name: 'Spanner Kit', checked: false },
    { id: 'emergencyTriangle', name: 'Emergency Triangle', checked: false },
    { id: 'item5', name: 'Item 5', checked: false },
    { id: 'item6', name: 'Item 6', checked: false },
  ];

  onDispatch() {
    console.log('Report Dispatched:', this.report);
    console.log('Checked Out Items:', this.checkOutItems.filter((item) => item.checked));
    alert('Report dispatched successfully!');
  }
}
