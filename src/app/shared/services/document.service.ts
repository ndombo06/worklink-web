import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  base_url: string = environment.API_url + environment.coreService+ '/api/v1';
  userType: string;

  private documentSource = new BehaviorSubject<any>(null);
  currentDocument = this.documentSource.asObservable();

  constructor(private http: HttpClient) {}

  deleteDocument(id: any) {
    return this.http.delete(`${this.base_url}/vehicle/addons/document/${id}`);
  }

  updateDocument(document: any) {
    this.documentSource.next(document);
  }
}
