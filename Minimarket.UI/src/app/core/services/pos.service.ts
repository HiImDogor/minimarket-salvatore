import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductDto } from './product.service';

export interface SaleDetailCreateDto {
  productId: number;
  quantity: number;
}

export interface SaleCreateDto {
  userId: number;
  customerId?: number;
  paymentMethod: number; // 0=Cash, 1=DebitCard, 2=CreditCard, 3=Transfer
  tenderedAmount: number;
  details: SaleDetailCreateDto[];
}

@Injectable({
  providedIn: 'root'
})
export class PosService {
  private apiUrl = 'http://localhost:5100/api';

  constructor(private http: HttpClient) { }

  searchProducts(query: string): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(`${this.apiUrl}/products/search?q=${query}`);
  }

  createSale(sale: SaleCreateDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/sales`, sale);
  }

  getSaleById(id: number): Observable<SaleDto> {
    return this.http.get<SaleDto>(`${this.apiUrl}/sales/${id}`);
  }
}

export interface SaleDetailDto {
  id: number;
  productId: number;
  productName: string;
  productCode: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
  total: number;
}

export interface SaleDto {
  id: number;
  saleDate: string;
  documentType: string;
  documentNumber: string | null;
  paymentMethod: number;
  subTotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  tenderedAmount: number;
  changeAmount: number;
  status: string;
  cashRegisterSessionId: number | null;
  details: SaleDetailDto[];
}
