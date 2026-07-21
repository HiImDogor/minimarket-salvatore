import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductDto } from './product.service';

export interface InventoryTransaction {
  id: number;
  productId: number;
  type: string;
  quantity: number;
  reference: string;
  notes?: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5100/api/inventory';

  getLowStockProducts(threshold: number = 5): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(`${this.apiUrl}/low-stock?threshold=${threshold}`);
  }

  getProductKardex(productId: number): Observable<InventoryTransaction[]> {
    return this.http.get<InventoryTransaction[]>(`${this.apiUrl}/kardex/${productId}`);
  }
}
