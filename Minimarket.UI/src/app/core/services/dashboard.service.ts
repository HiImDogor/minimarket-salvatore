import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RecentSaleDto {
  id: number;
  saleDate: string;
  status: string;
  totalAmount: number;
}

export interface DashboardDto {
  totalSalesToday: number;
  totalOrdersToday: number;
  activeProducts: number;
  lowStockProducts: number;
  recentSales: RecentSaleDto[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  // Using direct localhost to match the previous workaround for apiUrl
  private apiUrl = 'http://localhost:5100/api/dashboard';

  getDashboardMetrics(): Observable<DashboardDto> {
    return this.http.get<DashboardDto>(this.apiUrl);
  }
}
