import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private inventorySource = new BehaviorSubject<any>(null);
  currentInventory = this.inventorySource.asObservable();

  constructor() {}

  updateInventory(inventory: any) {
    this.inventorySource.next(inventory);
  }
}