import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ProductService, ProductDto } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-search-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatIconModule, MatInputModule, MatFormFieldModule, CurrencyPipe],
  templateUrl: './product-search-dialog.component.html',
  styleUrl: './product-search-dialog.component.scss'
})
export class ProductSearchDialogComponent implements OnInit {
  products: ProductDto[] = [];
  filteredProducts: ProductDto[] = [];
  searchQuery: string = '';
  loading: boolean = true;

  private productService = inject(ProductService);
  public dialogRef = inject(MatDialogRef<ProductSearchDialogComponent>);

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data.filter(p => p.isActive);
        this.filteredProducts = this.products;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading products', err);
        this.loading = false;
      }
    });
  }

  filterProducts(): void {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredProducts = this.products;
      return;
    }

    this.filteredProducts = this.products.filter(p => 
      p.name.toLowerCase().includes(query) || 
      (p.barcode && p.barcode.includes(query)) ||
      (p.code && p.code.toLowerCase().includes(query))
    );
  }

  selectProduct(product: ProductDto): void {
    if (product.stock > 0) {
      this.dialogRef.close(product);
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}
