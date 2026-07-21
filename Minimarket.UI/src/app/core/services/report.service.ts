import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DailySalesDto {
  date: string;
  totalAmount: number;
  orderCount: number;
}

export interface TopProductDto {
  productId: number;
  productName: string;
  productCode: string;
  quantitySold: number;
  totalRevenue: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5100/api/reports';

  getDailySales(startDate: Date, endDate: Date): Observable<DailySalesDto[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
      
    return this.http.get<DailySalesDto[]>(`${this.apiUrl}/daily-sales`, { params });
  }

  getTopProducts(startDate: Date, endDate: Date, top: number = 5): Observable<TopProductDto[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString())
      .set('top', top.toString());
      
    return this.http.get<TopProductDto[]>(`${this.apiUrl}/top-products`, { params });
  }
}
