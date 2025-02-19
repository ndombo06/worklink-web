import { AuthService } from './../../../shared/services/auth.service';
import { Component, OnInit, TemplateRef } from '@angular/core';
import {
  FormArray,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AssetService } from 'src/app/shared/services/asset.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';

declare var $: any;

declare var $: any;

@Component({
  selector: 'app-vehicle',
  templateUrl: './vehicle.component.html',
  styleUrls: ['./vehicle.component.css'],
  standalone: false,
})
export class VehicleComponent implements OnInit {

  searchTerm = {
    make: '',
    regno: '',
    status: '',
    model: '',
    location: {
      city: ''
    },
    provider: ''
  };

  // Filter criteria
  filterRegNo: string = '';
  filterCity: string = '';
  filterStatus: string = '';
  filterModel: string = '';


  selectedInventory: any = null; // Store selected inventory item for modal


  warningThreshold = 30;

  displayedVehicles: any[] = []; // Stores currently displayed records

  // Sorting state
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  filteredVehicles: any[] = [];

  vehicleLink: string = 'https://example.com/car-rental'; // Replace with your dynamic link

  vehicles: any;
  locations: any;
  selectedDirectorate: any;
  submitted = false;

  locationFilter: number = null;

  addForm: FormGroup;
  private maxDailyMileage$ = new Subscription();

  editForm: FormGroup;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  locationId: number = null;
  agencyId: number = null;
  shareLink: string = '';
  userType: string;
  clients: any;
   searchCriteria: string = null;
  isCarRental = environment.isCarRental;
  maxvehicleAddons = 6; // Limit the number of add-ons

  carMakes = [
    'Toyota',
    'Honda',
    'Nissan',
    'Mercedes-Benz',
    'BMW',
    'VolksWagen',
    'Lexus',
  ];

  selectedDoor: string = '';
  selectedSeat: string = '';

  constructor(
    private shiftsService: ShiftService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private assetService: AssetService,
    private agencyService: AgencyService,
    private storageService: StorageService,
    private fb: UntypedFormBuilder,
    private authService: AuthService
  ) {
    this.userType = authService.getUserType();
    this.getLocations();
  }

  ngOnInit(): void {
    this.getVehicles();

    console.log('This is the agencyId for This booking:', this.agencyId)


    this.addAddOn(); // Add initial input field

    this.editForm = this.fb.group({
      id: 0,
    });

    this.agencyId = this.storageService.decrypt(
      localStorage.getItem('agentId')
    );
  }

  ngOnDestroy() {
    this.maxDailyMileage$.unsubscribe();
  }



  get vehicleAddons(): FormArray {
    return this.addForm.get('vehicleAddons') as FormArray;
  }

  // Method to create a new add-on form group
  createAddOn(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required], // Add-on name
      price: ['', [Validators.required, Validators.min(0)]], // Add-on price
    });
  }

  // Add a new add-on item
  addAddOn(): void {
    if (this.vehicleAddons.length < this.maxvehicleAddons) {
      this.vehicleAddons.push(this.createAddOn());
    }
  }

  // Remove an add-on item by index
  removeAddOn(index: number): void {
    this.vehicleAddons.removeAt(index);
  }

  onDoorSelected(door: string) {
    console.log('Selected Door:', door);
    this.selectedDoor = door;
  }
  onSeatSelected(seat: string) {
    console.log('Selected Seat:', seat);
    this.selectedSeat = seat;
  }

  formInit(modal) {
    this.addForm = this.fb.group({
      agency: this.fb.group({
        id: [
          this.storageService.decrypt(localStorage.getItem('agentId')),
          Validators.required,
        ],
      }),
      name: ['', Validators.required],
      notes: [''],
      status: ['AVAILABLE'],
      stock: [''],
      model: ['', Validators.required],
      regno: [''],
      version: [''],
      color: [''],
      vehicleAddons: this.fb.array([]),
    });

    this.openModal(modal);
  }

  formInitRental(modal) {
    this.addForm = this.fb.group({
      agency: this.fb.group({
        id: [
          this.storageService.decrypt(localStorage.getItem('agentId')),
          Validators.required,
        ],
      }),

      vehicleAddons: this.fb.array([]),
      description: [
        '', // Initial value
        [
          Validators.required, // Field is required
          Validators.maxLength(160), // Maximum 160 characters
        ],
      ],
      name: ['', Validators.required],
      notes: [''],
      status: ['AVAILABLE'],
      stock: [''],
      model: ['', Validators.required],
      regno: ['', Validators.required],
      version: [''],
      color: ['', Validators.required],
      capacity: [''],

      carType: [''],
      doors: ['', Validators.required],
      engineNumber: ['', Validators.required],
      engineSize: ['', Validators.required],
      forRental: [true],
      fuelType: ['', Validators.required],
      locationId: ['', Validators.required],
      location: this.fb.group({
        id: ['', Validators.required],
      }),
      mainPhoto: [''],
      maxAge: [''],
      depositAmt: ['0'],
      airConditioning: [false],
      maxDailyMileage: ['0', Validators.required],
      excessMileageRate: ['0', Validators.required],
      minAge: [''],
      seats: ['', Validators.required],
      trackerId: ['', Validators.required],
      transmissionType: ['', Validators.required],
      type: ['', Validators.required],
      vehicleRates: this.fb.array([
        this.fb.group({
          rate: ['', Validators.required],
          weekDay: ['MTF'],
          desc: ['Mon - Fri'],
        }),
        this.fb.group({
          rate: ['', Validators.required],
          weekDay: ['SUN'],
          desc: ['Sun'],
        }),
        this.fb.group({
          rate: ['', Validators.required],
          weekDay: ['SAT'],
          desc: ['Sat'],
        }),
      ]),
    });

    let y = {
      "capacity:[''],": 0,
      "carType:[''],": 'string',
      "color:[''],": 'string',
      "doors:[''],": 0,
      "engineNumber:[''],": 'string',
      "engineSize:[''],": 'string',
      "forRental:[''],": true,
      "fuelType:[''],": 'PETROL',
      "mainPhoto:[''],": 'string',
      "maxAge:[''],": 0,
      "maxDailyMileage:[''],": 0,
      "excessMileageRate:[''],": 0,
      "minAge:[''],": 0,
      "seats:[''],": 0,
      "trackerId:[''],": 'string',
      "transmissionType:[''],": 'AUTO',
      "type:[''],": 'SUV',
      "vehicleRates:[''],": [
        {
          createdDate: 'yyyy-MM-dd',
          id: 0,
          lastModifiedDate: 'yyyy-MM-dd',
          rate: 0,
          version: 0,
          weekDay: 'MONDAY',
        },
      ],
    };

    // If maxDailyMileage changes to '' (value for Unlimited), set the excess charge to 0
    const maxDailyMileageControl = this.addForm.get('maxDailyMileage');
    if (maxDailyMileageControl) {
      this.maxDailyMileage$.add(
        maxDailyMileageControl.valueChanges.subscribe((value) => {
          if (value === 0 || value === '0') {
            this.addForm.patchValue({
              excessMileageRate: 0,
            });
          }
        })
      );
    }

    this.openModal(modal);
  }

  track(item: any, index: number) {
    return index;
  }

  get ratesArray() {
    return <UntypedFormArray>this.addForm.get('vehicleRates');
  }

  // handlePageChange(event) {
  //   if (this.totalItems - ((this.page - 1) * (this.pageSize + 1) - this.showin) <=0)
  //     return (this.page = 0);

  //   if (event == 'next') {
  //     this.page += 1;
  //   } else if (event == 'prev' && this.page != 1) {
  //     this.page -= 1;
  //   }

  //   this.getVehicles();
  //   this.paginateVehicles(); // 🔹 Now calls pagination instead of fetching again

  // }

  handlePageChange(event) {
    if (this.totalItems - ((this.page - 1) * (this.pageSize + 1) - this.showin) <=0)
      return (this.page = 0);

    if (event === 'next' && !this.last) {
      this.page += 1;
    } else if (event === 'prev' && this.page > 1) {
      this.page -= 1;
    }

    this.getVehicles();

    this.paginateVehicles(); // Paginate already loaded data
  }




  getVehicles() {
    this.assetService
      .getAgencyAssets(
        this.storageService.decrypt(localStorage.getItem('agentId')),
        'VEHICLE',
        this.searchCriteria,
        this.page - 1,
        this.pageSize
      )
      .subscribe((data) => {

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
        array.sort(function (a, b) {
          if (a.name < b.name) {
            return -1;
          }
          if (a.name > b.name) {
            return 1;
          }
          return 0;
        });

        this.vehicles = array;
        this.filteredVehicles = [...this.vehicles]; // Initialize filtered data
        console.log(this.filteredVehicles);
        this.calculateExpiryWarnings(); // ✅ Call here after getting vehicles
        this.paginateVehicles(); // Apply pagination


      });

      console.log('Total Vehicles Fetched:', this.vehicles.length);


  }

  paginateVehicles() {
    const startIndex = (this.page - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedVehicles = this.filteredVehicles.slice(startIndex, endIndex);
  }



  filterVehicles() {
    this.filteredVehicles = this.vehicles.filter(vehicle => {
      return (
        (!this.filterRegNo || (vehicle.regno && vehicle.regno.toLowerCase().includes(this.filterRegNo.toLowerCase()))) &&
        (!this.filterCity || (vehicle.location?.city && vehicle.location.city.toLowerCase().includes(this.filterCity.toLowerCase()))) &&
        (!this.filterStatus || (vehicle.status && vehicle.status.toLowerCase().includes(this.filterStatus.toLowerCase()))) &&
        (!this.filterModel || (vehicle.model && vehicle.model.toLowerCase().includes(this.filterModel.toLowerCase())))
      );
    });

    this.paginateVehicles(); // Reapply pagination

  }


  isInventoryExpiringSoon(inventory: any[]): boolean {
    return inventory?.some((item) => item.isExpiringSoon);
  }

  openInventoryModal(inventoryItem: any, modal: TemplateRef<any>): void {
    this.selectedInventory = inventoryItem;
    this.modalService.open(modal, { centered: true });
  }


  calculateExpiryWarnings(): void {
    const today = new Date();

    this.filteredVehicles.forEach((vehicle: any) => {
      if (vehicle.inventory && vehicle.inventory.length > 0) {
        vehicle.inventory.forEach((item: any) => {
          const nextCheckDate = new Date(item.nextCheckDate);
          const timeDiff = nextCheckDate.getTime() - today.getTime();
          const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

          // Add warning flags to each inventory item
          item.isExpiringSoon = daysRemaining <= this.warningThreshold;
          item.daysRemaining = daysRemaining;
        });
      }
    });
  }



  // applyFilter(): void {
  //   if (
  //     !this.searchTerm.make &&
  //     !this.searchTerm.regno &&
  //     !this.searchTerm.status &&
  //     !this.searchTerm.model &&
  //     !this.searchTerm.color &&
  //     !this.searchTerm.provider
  //   ) {
  //     this.filteredVehicles = [...this.vehicles]; // Reset if no filter input
  //     return;
  //   }

  //   this.filteredVehicles = this.vehicles.filter(vehicle =>
  //     (this.searchTerm.make ? vehicle.name.toLowerCase().includes(this.searchTerm.make.toLowerCase()) : true) &&
  //     (this.searchTerm.regno ? vehicle.regno.toLowerCase().includes(this.searchTerm.regno.toLowerCase()) : true) &&
  //     (this.searchTerm.status ? vehicle.status.toLowerCase().includes(this.searchTerm.status.toLowerCase()) : true) &&
  //     (this.searchTerm.model ? vehicle.model.toLowerCase().includes(this.searchTerm.model.toLowerCase()) : true) &&
  //     (this.searchTerm.color ? vehicle.color.toLowerCase().includes(this.searchTerm.color.toLowerCase()) : true) &&
  //     (this.searchTerm.provider ? vehicle.agency.name.toLowerCase().includes(this.searchTerm.provider.toLowerCase()) : true)
  //   );

  // }

  applyFilter(): void {
    const { make, regno, status, model, location, provider } = this.searchTerm;

    if (!make && !regno && !status && !model && (!location || !location.city) && !provider) {
      this.filteredVehicles = [...this.vehicles]; // Reset to full data
    } else {
      this.filteredVehicles = this.vehicles.filter(vehicle =>
        (make ? vehicle.name.toLowerCase().includes(make.toLowerCase()) : true) &&
        (regno ? vehicle.regno.toLowerCase().includes(regno.toLowerCase()) : true) &&
        (status ? vehicle.status.toLowerCase().includes(status.toLowerCase()) : true) &&
        (model ? vehicle.model.toLowerCase().includes(model.toLowerCase()) : true) &&
        (location && location.city ? vehicle.location.city.toLowerCase().includes(location.city.toLowerCase()) : true) &&
        (provider ? vehicle.agency.name.toLowerCase().includes(provider.toLowerCase()) : true)
      );
    }

    this.page = 1; // Reset to first page after filtering
    this.getVehicles(); // Refresh pagination after filtering
  }




  sortBy(field: string): void {
    if (this.sortColumn === field) {
      // Toggle sorting direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set new column to sort by
      this.sortColumn = field;
      this.sortDirection = 'asc';
    }

    // Sorting logic
    this.filteredVehicles.sort((a, b) => {
      const valueA = this.getFieldValue(a, field);
      const valueB = this.getFieldValue(b, field);

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Helper function to access nested fields like `agency.name`
  getFieldValue(obj: any, field: string): any {
    return field.includes('.') ? field.split('.').reduce((o, i) => o[i], obj) : obj[field];
  }

  getLocations() {
    this.shiftsService
      .getPaginatedShiftLocations(this.page - 1, 1000)
      .subscribe((data) => {
        this.locations = data.content;
        console.log(this.locations);
      });
  }

  openModal(modal) {
    this.modalService.open(modal, { centered: true });
  }

  createVehicle(form: UntypedFormGroup) {
    this.submitted = true;
    form.patchValue({
      location: { id: form.value.locationId },
    });

    // return console.log("🚀 Form Data Before Submission:", JSON.stringify(form.value, null, 2));

    if (form.valid) {
      this.assetService.createAsset(form.value).subscribe((resp) => {
        this.modalService.dismissAll();
        this.getVehicles();
        this.toast.success('Vehicle Added Successfully');
      });
    } else {
      this.toast.warning('Please add the required information');
    }
  }

  updateDirectorate(form: UntypedFormGroup) {
    console.log(form.value);

    if (form.valid) {
      this.shiftsService
        .updateShiftDirectorate(form.value)
        .subscribe((resp) => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getVehicles();
          this.toast.success('Directorate Updated Successfully');
        });
    } else {
      this.toast.warning('Missing Required Info');
    }
  }

  loadDirectorate(ref, modal, edit) {
    if (ref) {
      this.vehicles.forEach((r) => {
        if (r.id == ref) {
          this.selectedDirectorate = r;
        }
      });

      if (edit && this.selectedDirectorate) {
        this.editForm = this.fb.group({
          id: [this.selectedDirectorate.id, Validators.required],
          locationId: [
            this.getLocationId(this.selectedDirectorate.location),
            Validators.required,
          ],
          name: [this.selectedDirectorate.name, Validators.required],
          postCode: [this.selectedDirectorate.postCode, Validators.required],
          phoneNumber: [
            this.selectedDirectorate.phoneNumber,
            Validators.required,
          ],
        });
      }
    }

    if (modal) {
      this.openModal(modal);
    }
  }

  getLocationId(ref) {
    let lid;

    if (ref) {
      this.locations?.forEach((r) => {
        if (r.name == ref) {
          lid = r.id;
        }
      });
    }

    return lid;
  }

  copyToClipboard(link: string): void {
    navigator.clipboard.writeText(link).then(
      () => {
        this.toast.success('Link copied to clipboard!');
      },
      (err) => {
        this.toast.error('Failed to copy link!');
      }
    );
  }

  copyDynamicLink(locationId: number, modal: NgbModalRef): void {
    if (locationId != null) {
      const link = ` https://mykarlink.com/vehicles/search?location=${locationId}&agencyId=${this.agencyId}`;
      this.shareLink = link;
      navigator.clipboard.writeText(link).then(
        () => {
          this.toast.success('Link copied to clipboard!');
        },
        (err) => {
          this.toast.error('Failed to copy link!');
          console.error('Clipboard copy failed:', err);
        }
      );
    } else {
      this.toast.warning('No location selected!');
    }
    this.locationId = null; // Reset locationId or any other fields as needed
    // Close the modal
    modal.close();
  }
}
