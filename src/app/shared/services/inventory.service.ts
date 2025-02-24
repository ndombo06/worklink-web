import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  base_url: string = environment.API_url + environment.coreService+ '/api/v1';
  userType: string;

  private inventorySource = new BehaviorSubject<any>(null);
  currentInventory = this.inventorySource.asObservable();

  constructor(private http: HttpClient) {}

  deleteInventoryItem(id: any) {
    return this.http.delete(`${this.base_url}/vehicle/addons/inventory/${id}`);
  }

  updateInventory(inventory: any) {
    this.inventorySource.next(inventory);
  }
}
