import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { ReportService, DailySalesDto, TopProductDto } from '../../core/services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatSelectModule, MatIconModule, MatCardModule, CurrencyPipe, DatePipe],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit {
  private reportService = inject(ReportService);

  dateRange: string = '7'; // Default: last 7 days
  dailySales: DailySalesDto[] = [];
  topProducts: TopProductDto[] = [];
  
  maxSaleAmount: number = 0;
  totalRevenue: number = 0;

  ngOnInit() {
    this.loadReports();
  }

  loadReports() {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - parseInt(this.dateRange) + 1);

    this.reportService.getDailySales(start, end).subscribe(data => {
      this.dailySales = data;
      this.maxSaleAmount = Math.max(...data.map(d => d.totalAmount), 1); // Avoid division by 0
      this.totalRevenue = data.reduce((sum, item) => sum + item.totalAmount, 0);
    });

    this.reportService.getTopProducts(start, end, 5).subscribe(data => {
      this.topProducts = data;
    });
  }

  getBarHeight(amount: number): string {
    const percentage = (amount / this.maxSaleAmount) * 100;
    return `${Math.max(percentage, 5)}%`; // Minimum height for visibility
  }
}
