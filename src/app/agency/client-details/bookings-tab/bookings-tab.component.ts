import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface Booking {
    id: number;
    date: string
    vehicle: string;
    regNo: string;
    daysHired: number;
    amount: number
}

@Component({
    selector: 'app-bookings-tab',
    templateUrl: './bookings-tab.component.html',
    standalone: true,
    imports: [CommonModule, RouterModule]
})
export class BookingsTabComponent {
    clientId = input<string>()

    bookings: Booking[] = [
        {
            id: 1,
            date: '2024-03-15',
            vehicle: 'Toyota Fortuner',
            regNo: 'KDD 123G',
            daysHired: 3,
            amount: 3600
        },
        {
            id: 2,
            date: '2024-03-14',
            vehicle: 'VW Polo',
            regNo: 'KCE 445H',
            daysHired: 5,
            amount: 3250
        },
        {
            id: 3,
            date: '2024-03-10',
            vehicle: 'Ford Ranger',
            regNo: 'KBZ 789J',
            daysHired: 2,
            amount: 1800
        },
        {
            id: 4,
            date: '2024-03-08',
            vehicle: 'Mercedes C200',
            regNo: 'KCA 234K',
            daysHired: 1,
            amount: 1500
        },
        {
            id: 5,
            date: '2024-03-05',
            vehicle: 'BMW X3',
            regNo: 'KDE 567L',
            daysHired: 4,
            amount: 5200
        }
    ];
}
