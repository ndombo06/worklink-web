import { VehicleBooking } from "./VehicleBookingResponse";

export class Vehicle {
    id: number;
    name: string;
    model: string;
    color: string;
    mainPhoto: string;
    engineNumber: string;
    airConditioning: boolean;
    depositAmt: number;
    minHireDays: number;
    engineSize: string;
    trackerId: string;
    contactPerson: string;
    contactPhone: string;
    contactAddress: string;
    notes: string;
    regno: string;
    maxAge: number = 18;
    minAge: number = 65;
    seats: number;
    doors: number;
    description: string;
    forRental: boolean = false;
    hourlyRate: number;
    mileageRate: number;
    mileage: number;
    maxDailyMileage: number;
    excessMileageRate: number;
    approved: boolean;
    status: AssetStatus;
    fuelType: FuelType;
    transmissionType: TransmissionType;
    capacity: number;
    type: VehicleType = VehicleType.DEFAULT;
    agency: Agency;
    locations: Location[];
    transports: Set<Transport> = new Set<Transport>();
    vehicleRates: Set<VehicleRate> = new Set<VehicleRate>();
    vehicleAddons: Set<VehicleInventory> = new Set<VehicleInventory>();
    vehicleBookings: Set<VehicleBooking> = new Set<VehicleBooking>();
    vehicleDocuments: Set<VehicleDocument> = new Set<VehicleDocument>();
    vehicleInventories: Set<VehicleInventory> = new Set<VehicleInventory>();
    photos: Set<VehiclePhoto> = new Set<VehiclePhoto>();
    vehicleAvailabilities: Set<VehicleAvailability> = new Set<VehicleAvailability>();


    get sundayRate(): number {
        const rate = Array.from(this.vehicleRates).find(rate => rate.weekDay.toString() == "SUN");
        return rate ? rate.rate : 0;
    }

    get saturdayRate(): number {
        const rate = Array.from(this.vehicleRates).find(rate => rate.weekDay.toString() == "SAT");
        return rate ? rate.rate : 0;
    }

    get weekdayRate(): number {
        const rate = Array.from(this.vehicleRates).find(rate => rate.weekDay.toString() == "MTF");
        return rate ? rate.rate : 0;
    }
    constructor(init?: Partial<Vehicle>) {
        Object.assign(this, init);
    }


}

export enum AssetStatus {
    AWAITING,
    AVAILABLE,
    DISABLED,
    REJECTED,
    EDITED
}

export enum FuelType {
    PETROL,
    DIESEL,
    ELECTRIC,
    HYBRID
}

export enum TransmissionType {
    MANUAL,
    AUTOMATIC
}

export enum VehicleType {
    DEFAULT,
    SEDAN,
    SUV,
    TRUCK,
    VAN
}

export class Agency {
    id: number;
    name: string;
    telephone: string;
    address: Address;
}

export class Location {
    id: number;
    name: string;
    timeZone: string;
}

export class Transport {
    id: number;
    name: string;
}

export class VehicleRate {
    id: number;
    weekDay: WeekDay;
    rate: number;
}

export class VehicleInventory {
    id: number;
    name: string;
    price: number;
}

// export class VehicleBooking {
//     id: number;
//     startZoned: Date;
//     endZoned: Date;
// }

export class VehicleDocument {
    id: number;
    name: string;
}

export class VehiclePhoto {
    id: number;
    url: string;
}

export class VehicleAvailability {
    id: number;
    date: Date;
}

export class Address {
    street: string;
    city: string;
    state: string;
    zipCode: string;
}

export type WeekDay = "MTF" | "SUN" | "SAT";
