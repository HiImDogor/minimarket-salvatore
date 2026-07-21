import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProductDto } from '../../core/services/product.service';
import { InventoryService, InventoryTransaction } from '../../core/services/inventory.service';

@Component({
  selector: 'app-kardex-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  providers: [DatePipe],
  template: `
    <h2 mat-dialog-title>Kárdex: {{ data.name }}</h2>
    <mat-dialog-content>
      <div class="kardex-info">
        <div class="info-item">
          <span class="label">SKU:</span>
          <span class="value">{{ data.barcode }}</span>
        </div>
        <div class="info-item">
          <span class="label">Stock Actual:</span>
          <span class="value stock-value">{{ data.stock }} unidades</span>
        </div>
      </div>

      <div class="loading-state" *ngIf="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Cargando historial...</p>
      </div>

      <div class="empty-state" *ngIf="!loading && transactions.length === 0">
        <mat-icon>history_toggle_off</mat-icon>
        <p>No hay movimientos registrados para este producto.</p>
      </div>

      <table mat-table [dataSource]="transactions" class="mat-elevation-z1" *ngIf="!loading && transactions.length > 0">
        
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef> Fecha </th>
          <td mat-cell *matCellDef="let element"> {{ element.createdAt | date:'dd/MM/yyyy HH:mm' }} </td>
        </ng-container>

        <ng-container matColumnDef="type">
          <th mat-header-cell *matHeaderCellDef> Tipo </th>
          <td mat-cell *matCellDef="let element">
            <span class="type-badge" [class.in]="element.type === 'In'" [class.out]="element.type === 'Out'">
              <mat-icon inline="true">{{ element.type === 'In' ? 'arrow_downward' : 'arrow_upward' }}</mat-icon>
              {{ element.type === 'In' ? 'ENTRADA' : 'SALIDA' }}
            </span>
          </td>
        </ng-container>

        <ng-container matColumnDef="quantity">
          <th mat-header-cell *matHeaderCellDef> Cantidad </th>
          <td mat-cell *matCellDef="let element" [class.text-success]="element.type === 'In'" [class.text-danger]="element.type === 'Out'">
            <strong>{{ element.type === 'In' ? '+' : '-' }}{{ element.quantity }}</strong>
          </td>
        </ng-container>

        <ng-container matColumnDef="reference">
          <th mat-header-cell *matHeaderCellDef> Referencia </th>
          <td mat-cell *matCellDef="let element" class="reference-cell"> {{ element.reference }} </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .kardex-info {
      display: flex;
      gap: 32px;
      margin-bottom: 24px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      .info-item {
        display: flex;
        flex-direction: column;
        .label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; font-weight: 600; }
        .value { font-size: 16px; font-weight: 500; color: #2c3e50; }
        .stock-value { font-size: 20px; font-weight: 700; color: #2980b9; }
      }
    }
    .type-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      &.in { background: #e8f8f5; color: #1abc9c; }
      &.out { background: #fdedec; color: #e74c3c; }
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .text-success { color: #1abc9c; }
    .text-danger { color: #e74c3c; }
    .reference-cell { color: #7f8c8d; font-size: 13px; }
    
    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 0;
      color: #95a5a6;
      p { margin-top: 16px; }
    }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.5; }
    
    table { width: 100%; }
  `]
})
export class KardexDialogComponent implements OnInit {
  public data: ProductDto = inject(MAT_DIALOG_DATA);
  private inventoryService = inject(InventoryService);

  transactions: InventoryTransaction[] = [];
  loading = true;
  displayedColumns: string[] = ['date', 'type', 'quantity', 'reference'];

  ngOnInit() {
    this.inventoryService.getProductKardex(this.data.id).subscribe({
      next: (res) => {
        this.transactions = res;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
