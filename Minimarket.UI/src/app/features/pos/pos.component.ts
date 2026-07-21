import { Component, ElementRef, ViewChild, inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PosService, SaleCreateDto, SaleDetailCreateDto } from '../../core/services/pos.service';
import { ProductDto } from '../../core/services/product.service';
import { CashRegisterService, CashRegisterDto } from '../../core/services/cash-register.service';
import { TicketDialogComponent } from './ticket-dialog/ticket-dialog.component';
import { ProductSearchDialogComponent } from './product-search-dialog/product-search-dialog.component';

interface CartItem extends ProductDto {
  quantity: number;
  subTotal: number;
}

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatFormFieldModule, MatInputModule, 
    MatButtonModule, MatIconModule, MatSelectModule, MatSnackBarModule, MatDialogModule, CurrencyPipe
  ],
  templateUrl: './pos.component.html',
  styleUrl: './pos.component.scss'
})
export class PosComponent implements OnInit {
  searchQuery = '';
  cart: CartItem[] = [];
  
  paymentMethod = 0; // 0=Efectivo, 1=Debito, 2=Credito, 3=Transferencia
  tenderedAmount: number | null = null;
  
  private posService = inject(PosService);
  private cashRegisterService = inject(CashRegisterService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  @ViewChild('searchInput') searchInput!: ElementRef;

  // Cash Register State
  isRegisterOpen = false;
  currentSession: CashRegisterDto | null = null;
  openingAmount: number = 0;
  closingAmount: number = 0;
  isClosing = false;

  ngOnInit() {
    this.checkCashRegister();
  }

  checkCashRegister() {
    this.cashRegisterService.getCurrentSession().subscribe({
      next: (session) => {
        this.currentSession = session;
        this.isRegisterOpen = true;
      },
      error: () => {
        this.isRegisterOpen = false;
        this.currentSession = null;
      }
    });
  }

  openRegister() {
    if(this.openingAmount < 0) return;
    this.cashRegisterService.openSession({ initialAmount: this.openingAmount }).subscribe({
      next: (session) => {
        this.currentSession = session;
        this.isRegisterOpen = true;
        this.snackBar.open('Caja abierta exitosamente', 'OK', { duration: 2000 });
        setTimeout(() => this.searchInput?.nativeElement?.focus(), 100);
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error al abrir caja', 'Cerrar', { duration: 3000 });
      }
    });
  }

  startClosing() {
    this.isClosing = true;
    this.closingAmount = 0;
  }

  cancelClosing() {
    this.isClosing = false;
  }

  confirmClose() {
    this.cashRegisterService.closeSession({ actualAmount: this.closingAmount, notes: '' }).subscribe({
      next: (session) => {
        this.isRegisterOpen = false;
        this.currentSession = null;
        this.isClosing = false;
        let diff = (session as any).difference;
        let msg = diff === 0 ? 'Caja cerrada cuadre perfecto!' : `Caja cerrada. Descuadre: $${diff}`;
        this.snackBar.open(msg, 'OK', { duration: 5000 });
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error al cerrar caja', 'Cerrar', { duration: 3000 });
      }
    });
  }

  get subTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.subTotal, 0);
  }

  get tax(): number {
    return this.cart.reduce((sum, item) => sum + (item.subTotal * ((item.taxRate || 0) / 100)), 0);
  }

  get total(): number {
    return this.subTotal + this.tax;
  }

  get change(): number {
    return (this.tenderedAmount || 0) - this.total;
  }

  get isValidSale(): boolean {
    if (this.cart.length === 0) return false;
    if (this.paymentMethod === 0) {
      return (this.tenderedAmount || 0) >= this.total;
    }
    return true; // Tarjeta/Transferencia asume monto exacto
  }

  onSearch(event: any) {
    if (event.key === 'Enter' && this.searchQuery.trim()) {
      this.posService.searchProducts(this.searchQuery).subscribe(results => {
        if (results.length === 1) {
          this.addToCart(results[0]);
          this.searchQuery = '';
        } else if (results.length > 1) {
          const exact = results.find(p => p.barcode === this.searchQuery || p.code === this.searchQuery);
          if (exact) {
            this.addToCart(exact);
            this.searchQuery = '';
          } else {
            this.snackBar.open('Múltiples resultados. Refina la búsqueda.', 'Cerrar', { duration: 3000 });
          }
        } else {
          this.snackBar.open('Producto no encontrado', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }

  openProductCatalog() {
    const dialogRef = this.dialog.open(ProductSearchDialogComponent, {
      width: '800px',
      maxWidth: '95vw',
      disableClose: false
    });

    dialogRef.afterClosed().subscribe((selectedProduct: ProductDto) => {
      if (selectedProduct) {
        this.addToCart(selectedProduct);
        setTimeout(() => this.searchInput?.nativeElement?.focus(), 100);
      }
    });
  }

  addToCart(product: ProductDto) {
    const existingItem = this.cart.find(item => item.id === product.id);
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        existingItem.quantity++;
        existingItem.subTotal = existingItem.quantity * existingItem.salePrice;
      } else {
        this.snackBar.open(`No hay más stock de ${product.name}`, 'Cerrar', { duration: 3000 });
      }
    } else {
      if (product.stock > 0) {
        this.cart.push({
          ...product,
          quantity: 1,
          subTotal: product.salePrice
        });
      } else {
        this.snackBar.open(`${product.name} está agotado`, 'Cerrar', { duration: 3000 });
      }
    }
  }

  updateQuantity(item: CartItem, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty > 0 && newQty <= item.stock) {
      item.quantity = newQty;
      item.subTotal = item.quantity * item.salePrice;
    } else if (newQty === 0) {
      this.removeFromCart(item);
    } else if (newQty > item.stock) {
      this.snackBar.open(`Stock máximo alcanzado para ${item.name}`, 'Cerrar', { duration: 3000 });
    }
  }

  removeFromCart(item: CartItem) {
    this.cart = this.cart.filter(i => i.id !== item.id);
  }

  onPaymentMethodChange() {
    if (this.paymentMethod !== 0) {
      this.tenderedAmount = this.total; // Tarjeta/Transferencia siempre exacto
    } else {
      this.tenderedAmount = null;
    }
  }

  finalizeSale() {
    if (!this.isValidSale) return;

    const details: SaleDetailCreateDto[] = this.cart.map(item => ({
      productId: item.id,
      quantity: item.quantity
    }));

    const saleDto: SaleCreateDto = {
      userId: 1, // Default user
      paymentMethod: this.paymentMethod,
      tenderedAmount: this.paymentMethod === 0 ? (this.tenderedAmount || this.total) : this.total,
      details: details
    };

    this.posService.createSale(saleDto).subscribe({
      next: (res) => {
        this.snackBar.open('Venta finalizada exitosamente 💰', 'Cerrar', { 
          duration: 4000, panelClass: ['bg-success', 'text-white'] 
        });
        this.clearCart();
        
        // Abrir ticket
        if (res.saleId) {
          this.dialog.open(TicketDialogComponent, {
            data: { saleId: res.saleId },
            width: '400px',
            disableClose: true // obligar a que el usuario interactúe
          });
        }
      },
      error: (err) => {
        console.error('Error al vender:', err);
        this.snackBar.open(err.error?.message || 'Error al procesar la venta', 'Cerrar', { duration: 5000 });
      }
    });
  }

  clearCart() {
    this.cart = [];
    this.searchQuery = '';
    this.tenderedAmount = null;
    this.paymentMethod = 0;
    setTimeout(() => {
      if (this.searchInput) {
        this.searchInput.nativeElement.focus();
      }
    }, 100);
  }
}
