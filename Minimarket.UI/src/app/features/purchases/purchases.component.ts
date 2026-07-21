import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PurchaseService, Provider, PurchaseCreate, PurchaseDetailCreate } from '../../core/services/purchase.service';
import { ProductService, ProductDto } from '../../core/services/product.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    MatAutocompleteModule,
    MatSnackBarModule
  ],
  template: `
    <div class="purchases-container">
      <header class="header">
        <h1>Ingreso de Compras</h1>
        <p>Registra facturas de proveedores e incrementa el stock de forma segura.</p>
      </header>

      <div class="content-grid">
        <!-- Formulario principal -->
        <mat-card class="form-card">
          <mat-card-content>
            <form [formGroup]="purchaseForm" class="purchase-form">
              <mat-form-field appearance="outline">
                <mat-label>Proveedor</mat-label>
                <mat-select formControlName="providerId">
                  <mat-option *ngFor="let p of providers" [value]="p.id">
                    {{ p.businessName }} (RUT: {{ p.rut }})
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>N° de Factura / Orden</mat-label>
                <input matInput formControlName="orderNumber" placeholder="Ej: FAC-10293">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Buscador de Productos</mat-label>
                <mat-icon matPrefix>search</mat-icon>
                <input matInput [formControl]="searchControl" [matAutocomplete]="auto" placeholder="Buscar por nombre o código...">
                <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onProductSelected($event)">
                  <mat-option *ngFor="let product of searchResults" [value]="product">
                    <div class="product-option">
                      <span class="product-name">{{ product.name }}</span>
                      <span class="product-sku">{{ product.barcode }}</span>
                    </div>
                  </mat-option>
                </mat-autocomplete>
              </mat-form-field>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- Lista de productos a comprar -->
        <mat-card class="list-card">
          <mat-card-header>
            <mat-card-title>Detalle de Compra</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="table-container" *ngIf="purchaseDetails.length > 0; else emptyState">
              <table mat-table [dataSource]="purchaseDetails" class="mat-elevation-z1">
                
                <ng-container matColumnDef="product">
                  <th mat-header-cell *matHeaderCellDef> Producto </th>
                  <td mat-cell *matCellDef="let element"> {{ getProductName(element.productId) }} </td>
                </ng-container>

                <ng-container matColumnDef="quantity">
                  <th mat-header-cell *matHeaderCellDef> Cantidad </th>
                  <td mat-cell *matCellDef="let element">
                    <mat-form-field appearance="outline" class="compact-input">
                      <input matInput type="number" [(ngModel)]="element.quantity" min="1" (change)="calculateTotal()">
                    </mat-form-field>
                  </td>
                </ng-container>

                <ng-container matColumnDef="cost">
                  <th mat-header-cell *matHeaderCellDef> Costo Unitario </th>
                  <td mat-cell *matCellDef="let element">
                    <mat-form-field appearance="outline" class="compact-input">
                      <span matPrefix>$ &nbsp;</span>
                      <input matInput type="number" [(ngModel)]="element.unitPrice" min="0" (change)="calculateTotal()">
                    </mat-form-field>
                  </td>
                </ng-container>

                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef> Subtotal </th>
                  <td mat-cell *matCellDef="let element" class="bold"> {{ (element.quantity * element.unitPrice) | currency:'CLP':'symbol-narrow':'1.0-0':'es-CL' }} </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef> </th>
                  <td mat-cell *matCellDef="let element">
                    <button mat-icon-button color="warn" (click)="removeItem(element.productId)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>

            <ng-template #emptyState>
              <div class="empty-state">
                <mat-icon>inventory_2</mat-icon>
                <p>Busca productos y añádelos a la compra</p>
              </div>
            </ng-template>

            <div class="total-section" *ngIf="purchaseDetails.length > 0">
              <div class="total-row">
                <span>Total a Pagar:</span>
                <span class="total-amount">{{ totalAmount | currency:'CLP':'symbol-narrow':'1.0-0':'es-CL' }}</span>
              </div>
              <button mat-flat-button color="primary" class="save-btn" [disabled]="purchaseForm.invalid" (click)="savePurchase()">
                <mat-icon>save</mat-icon> Registrar Compra y Subir Stock
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .purchases-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
      margin-bottom: 24px;
      h1 { margin: 0; font-size: 28px; font-weight: 700; color: #2c3e50; }
      p { margin: 4px 0 0; color: #7f8c8d; }
    }
    .content-grid {
      display: grid;
      grid-template-columns: 350px 1fr;
      gap: 24px;
      align-items: start;
    }
    .purchase-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 16px;
      mat-form-field { width: 100%; }
    }
    .product-option {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      .product-name { font-weight: 500; }
      .product-sku { font-size: 12px; color: #7f8c8d; }
    }
    .table-container {
      overflow-x: auto;
      table { width: 100%; }
      .compact-input {
        width: 100px;
        margin-top: 10px;
      }
      .bold { font-weight: 600; }
    }
    .empty-state {
      text-align: center;
      padding: 48px 24px;
      color: #95a5a6;
      mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 16px; opacity: 0.5; }
    }
    .total-section {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #ecf0f1;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 16px;
      .total-row {
        font-size: 24px;
        font-weight: 700;
        display: flex;
        gap: 24px;
        .total-amount { color: #27ae60; }
      }
      .save-btn { padding: 8px 32px; font-size: 16px; }
    }
    @media (max-width: 900px) {
      .content-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class PurchasesComponent implements OnInit {
  private purchaseService = inject(PurchaseService);
  private productService = inject(ProductService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  providers: Provider[] = [];
  purchaseForm: FormGroup;
  
  searchControl = this.fb.control('');
  searchResults: ProductDto[] = [];
  cachedProducts: Map<number, ProductDto> = new Map();

  purchaseDetails: PurchaseDetailCreate[] = [];
  displayedColumns: string[] = ['product', 'quantity', 'cost', 'total', 'actions'];
  totalAmount = 0;

  constructor() {
    this.purchaseForm = this.fb.group({
      providerId: [null, Validators.required],
      orderNumber: ['']
    });
  }

  ngOnInit() {
    this.loadProviders();
    this.setupSearch();
  }

  loadProviders() {
    this.purchaseService.getProviders().subscribe({
      next: (res) => this.providers = res,
      error: (err) => console.error('Error loading providers', err)
    });
  }

  setupSearch() {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || typeof query !== 'string' || query.length < 2) return of([]);
        return this.productService.searchProducts(query);
      })
    ).subscribe(results => {
      this.searchResults = results;
    });
  }

  onProductSelected(event: any) {
    const product: ProductDto = event.option.value;
    this.cachedProducts.set(product.id, product);
    this.searchControl.setValue(''); // Limpiar el buscador
    
    // Verificar si ya está en la lista
    const existing = this.purchaseDetails.find(d => d.productId === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.purchaseDetails.push({
        productId: product.id,
        quantity: 1,
        unitPrice: product.purchasePrice || 0
      });
      // Forzar render de la tabla
      this.purchaseDetails = [...this.purchaseDetails];
    }
    
    this.calculateTotal();
  }

  getProductName(productId: number): string {
    return this.cachedProducts.get(productId)?.name || 'Desconocido';
  }

  removeItem(productId: number) {
    this.purchaseDetails = this.purchaseDetails.filter(d => d.productId !== productId);
    this.calculateTotal();
  }

  calculateTotal() {
    this.totalAmount = this.purchaseDetails.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  }

  savePurchase() {
    if (this.purchaseForm.invalid || this.purchaseDetails.length === 0) return;

    const formVal = this.purchaseForm.value;
    const purchaseData: PurchaseCreate = {
      providerId: formVal.providerId,
      orderNumber: formVal.orderNumber,
      details: this.purchaseDetails
    };

    this.purchaseService.registerPurchase(purchaseData).subscribe({
      next: () => {
        this.snackBar.open('Compra registrada y stock actualizado', 'Cerrar', { duration: 3000, panelClass: 'success-snackbar' });
        // Reiniciar formulario
        this.purchaseForm.reset();
        this.purchaseDetails = [];
        this.calculateTotal();
      },
      error: (err) => {
        this.snackBar.open('Error al registrar compra: ' + err.error, 'Cerrar', { duration: 3000 });
      }
    });
  }
}
