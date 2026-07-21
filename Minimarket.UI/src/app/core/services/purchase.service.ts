import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Provider {
  id: number;
  businessName: string;
  rut: string;
}

export interface PurchaseDetailCreate {
  productId: number;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseCreate {
  providerId: number;
  orderNumber?: string;
  notes?: string;
  details: PurchaseDetailCreate[];
}

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5100/api/purchases';

  getProviders(): Observable<Provider[]> {
    return this.http.get<Provider[]>(`${this.apiUrl}/providers`);
  }

  registerPurchase(purchase: PurchaseCreate): Observable<any> {
    return this.http.post(this.apiUrl, purchase);
  }
}
