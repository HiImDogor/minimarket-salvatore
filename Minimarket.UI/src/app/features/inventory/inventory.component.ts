import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ProductService, ProductDto } from '../../core/services/product.service';
import { InventoryService } from '../../core/services/inventory.service';
import { KardexDialogComponent } from './kardex-dialog.component';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule
  ],
  template: `
    <div class="inventory-container">
      <header class="header">
        <h1>Control de Inventario</h1>
        <p>Monitorea tu stock, alertas y revisa el kárdex histórico.</p>
      </header>

      <!-- Alertas de Stock Bajo -->
      <mat-card class="alert-card" *ngIf="lowStockProducts.length > 0">
        <mat-card-header>
          <mat-icon mat-card-avatar color="warn">warning</mat-icon>
          <mat-card-title>Alertas de Stock Crítico</mat-card-title>
          <mat-card-subtitle>Los siguientes productos tienen 5 o menos unidades.</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="low-stock-grid">
            <div class="low-stock-item" *ngFor="let p of lowStockProducts" (click)="openKardex(p)">
              <span class="name">{{ p.name }}</span>
              <span class="stock" [class.empty]="p.stock === 0">{{ p.stock }} en stock</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Tabla Principal de Inventario -->
      <mat-card class="main-card">
        <mat-card-content>
          <table mat-table [dataSource]="products" class="mat-elevation-z1">
            
            <ng-container matColumnDef="sku">
              <th mat-header-cell *matHeaderCellDef> Código </th>
              <td mat-cell *matCellDef="let element" class="sku-cell"> {{ element.barcode }} </td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef> Producto </th>
              <td mat-cell *matCellDef="let element" class="name-cell"> {{ element.name }} </td>
            </ng-container>

            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef> Categoría </th>
              <td mat-cell *matCellDef="let element"> {{ element.categoryName }} </td>
            </ng-container>

            <ng-container matColumnDef="stock">
              <th mat-header-cell *matHeaderCellDef> Stock Actual </th>
              <td mat-cell *matCellDef="let element"> 
                <span class="stock-badge" [class.danger]="element.stock <= 5" [class.safe]="element.stock > 5">
                  {{ element.stock }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef> Kárdex </th>
              <td mat-cell *matCellDef="let element">
                <button mat-flat-button color="primary" (click)="openKardex(element)">
                  <mat-icon>history</mat-icon> Ver Historial
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .inventory-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
      margin-bottom: 24px;
      h1 { margin: 0; font-size: 28px; font-weight: 700; color: #2c3e50; }
      p { margin: 4px 0 0; color: #7f8c8d; }
    }
    .alert-card {
      margin-bottom: 24px;
      border-left: 4px solid #e74c3c;
    }
    .low-stock-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 16px;
    }
    .low-stock-item {
      background: #fdf2f0;
      border: 1px solid #fadbd8;
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      transition: transform 0.2s;
      &:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(231,76,60,0.1); }
      .name { font-weight: 600; color: #c0392b; }
      .stock { font-size: 14px; color: #e74c3c; font-weight: 500; margin-top: 4px; }
      .stock.empty { color: #000; font-weight: 700; }
    }
    .main-card {
      table { width: 100%; }
      .sku-cell { font-family: monospace; color: #7f8c8d; }
      .name-cell { font-weight: 500; color: #2c3e50; }
      .stock-badge {
        padding: 4px 12px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 13px;
        &.safe { background: #e8f8f5; color: #1abc9c; }
        &.danger { background: #fdedec; color: #e74c3c; }
      }
    }
  `]
})
export class InventoryComponent implements OnInit {
  private productService = inject(ProductService);
  private inventoryService = inject(InventoryService);
  private dialog = inject(MatDialog);

  products: ProductDto[] = [];
  lowStockProducts: ProductDto[] = [];
  displayedColumns: string[] = ['sku', 'name', 'category', 'stock', 'actions'];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.productService.getProducts().subscribe({
      next: (res) => {
        this.products = res;
      }
    });

    this.inventoryService.getLowStockProducts(5).subscribe({
      next: (res) => {
        this.lowStockProducts = res;
      }
    });
  }

  openKardex(product: ProductDto) {
    this.dialog.open(KardexDialogComponent, {
      width: '800px',
      data: product
    });
  }
}
