import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { DashboardService, DashboardDto, RecentSaleDto } from '../../core/services/dashboard.service';
import { ReportService, TopProductDto } from '../../core/services/report.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, CurrencyPipe, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private reportService = inject(ReportService);

  totalSales = 0;
  totalOrders = 0;
  activeProducts = 0;
  lowStock = 0;
  recentSales: RecentSaleDto[] = [];
  topProducts: TopProductDto[] = [];

  ngOnInit() {
    this.loadDashboardData();
    this.loadTopProducts();
  }

  loadDashboardData() {
    this.dashboardService.getDashboardMetrics().subscribe({
      next: (data: DashboardDto) => {
        this.totalSales = data.totalSalesToday;
        this.totalOrders = data.totalOrdersToday;
        this.activeProducts = data.activeProducts;
        this.lowStock = data.lowStockProducts;
        this.recentSales = data.recentSales;
      },
      error: (err) => console.error('Error loading dashboard data', err)
    });
  }

  loadTopProducts() {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    this.reportService.getTopProducts(startOfMonth, today, 5).subscribe({
      next: (data) => {
        this.topProducts = data;
      },
      error: (err) => console.error('Error loading top products', err)
    });
  }
}
