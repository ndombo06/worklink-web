export class VehicleBooking {
  id: number;
  invoices: Invoice[];
  firstname: string | null;
  surname: string | null;
  phone: string | null;
  vehicleId: number | null;
  byAgency: boolean;
  skipEmails: boolean;
  paidAmount: number;
  paymentRedirectUrl: string | null;
  cancelReason: string | null;
  fullPayment: boolean;
  vehicle: Vehicle;
  vehicleAddons: any[];
  vehicleAddonsIds: number[];
  checkoutItems: any | null;
  returnItems: any | null;
  gatewayType: string | null;
  fuelOut: number;
  fuelIn: number;
  mileageOut: number | null;
  mileageIn: number | null;
  damageImage: string | null;
  damageImageIn: string | null;
  signatureOutDate: string | null;
  signatureInDate: string | null;
  signatureOut: string | null;
  signatureOutName: string | null;
  signatureIn: string | null;
  signatureInName: string | null;
  damageInfoOut: any[];
  damageInfoIn: any[];
  extraCharges: any[];
  damagePhotos: any | null;
  client: Client;
  clientId: number | null;
  email: string;
  location: Location;
  discount: number | null;
  // daysHired: number | null;
  status: string;
  end: string;
  start: string; 

 }
 

export interface Invoice {
  id: number;
  agencyId: number;
  invoiceType: string;
  clientId: number;
  payeeId: number | null;
  workerId: number | null;
  workerName: string | null;
  clientName: string;
  client: Client;
  agencyName: string;
  totalAmount: number;
  subTotalAmount: number;
  discount: number;
  description: string | null;
  invoiceStatus: string;
  vatAmount: number;
  vatPercentage: number | null;
  invoiceDate: string;
  dueDate: string;
  published: string | null;
  invoiceItemResult: InvoiceItemResult[];
  paymentRef: string | null;
  payments: any[]; // Adjust if you have an InvoicePayment interface
  redirectUrl: string | null;
  clientSecret: string | null;
}

export interface InvoiceItemResult {
  id: number;
  shiftId: number | null;
  trainingId: number | null;
  dayOfTheWeek: any | null;
  startTime: string | null;
  endTime: string | null;
  startDate: string | null;
  endDate: string | null;
  assignmentCode: string | null;
  client: any | null;
  clientId: number | null;
  netAmount?: number;
  numberOfHoursWorked: number;
  rate: number;
  taxAmount?: number;
  taxExempt?: boolean;
  taxInclusive?: boolean;
  taxRate?: number;
  total: number;
  directorate: any | null;
  worker: any | null;
  shiftType: string | null;
  description: string;
}

export interface Client {
  id: number;
  name: string;
  sbsCode: string;
  purchaseOrder: string;
  telephone: string;
  address: Address;
  email: string;
  billingEmail: string;
  logo: string | null;
  totalBooking: number;
  agencyId: number | null;
  administratorCreateDto: any | null;
  serviceId: number;
}

export interface Address {
  firstLine: string;
  secondLine: string | null;
  town: string;
  county: string | null;
  postcode: string;
}

export interface Vehicle {
  version: number;
  createdDate: number;
  lastModifiedDate: string;
  id: number;
  name: string;
  model: string;
  color: string;
  mainPhoto: string | null;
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
  maxAge: number | null;
  minAge: number | null;
  seats: number;
  doors: number;
  description: string | null;
  forRental: boolean;
  hourlyRate: number | null;
  mileageRate: number | null;
  mileage: number;
  maxDailyMileage: number;
  excessMileageRate: number;
  approved: boolean | null;
  status: string;
  fuelType: string;
  transmissionType: string;
  capacity: number | null;
  type: string;
  vehicleDocuments: any[];
  vehicleInventories: any[];
  vehiclePhotos: any[];
  vehicleAvailabilities: any[];
  zone: string;
}

export interface Location {
  version: number;
  createdDate: string | null;
  lastModifiedDate: string | null;
  id: number;
  city: string;
  cityAscii: string | null;
  lng: number | null;
  lat: number | null;
  country: string;
  iso3: string | null;
  iso2: string | null;
  capital: string | null;
  adminName: string | null;
  timeZone: string;
  timeZoneId: string;
}
