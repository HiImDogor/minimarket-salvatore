import { Component, OnInit, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProductService, CategoryDto, BrandDto } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, 
    MatFormFieldModule, MatInputModule, MatSelectModule, 
    MatButtonModule, MatIconModule
  ],
  templateUrl: './product-dialog.component.html',
  styleUrl: './product-dialog.component.scss'
})
export class ProductDialogComponent implements OnInit {
  productForm: FormGroup;
  categories: CategoryDto[] = [];
  brands: BrandDto[] = [];
  isEditMode = false;

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProductDialogComponent>);
  private productService = inject(ProductService);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    this.productForm = this.fb.group({
      code: ['', Validators.required],
      barcode: [''],
      name: ['', Validators.required],
      description: [''],
      categoryId: ['', Validators.required],
      brandId: ['', Validators.required],
      purchasePrice: [0, [Validators.required, Validators.min(0)]],
      salePrice: [0, [Validators.required, Validators.min(0)]],
      taxRate: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      minStock: [0, [Validators.required, Validators.min(0)]],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    this.loadLookups();
    if (this.data && this.data.id) {
      this.isEditMode = true;
      this.productForm.patchValue(this.data);
      this.productForm.get('stock')?.disable();
    }
  }

  loadLookups() {
    this.productService.getCategories().subscribe(res => this.categories = res);
    this.productService.getBrands().subscribe(res => this.brands = res);
  }

  onSubmit() {
    if (this.productForm.valid) {
      if (this.isEditMode) {
        this.productService.updateProduct(this.data.id, this.productForm.value).subscribe({
          next: () => this.dialogRef.close(true),
          error: (err) => console.error('Error actualizando producto', err)
        });
      } else {
        this.productService.createProduct(this.productForm.value).subscribe({
          next: () => this.dialogRef.close(true),
          error: (err) => console.error('Error creando producto', err)
        });
      }
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
