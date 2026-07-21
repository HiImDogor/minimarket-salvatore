import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategoryDto {
  id: number;
  name: string;
}

export interface BrandDto {
  id: number;
  name: string;
}

export interface ProductDto {
  id: number;
  code: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId: number;
  categoryName?: string;
  brandId: number;
  brandName?: string;
  purchasePrice: number;
  salePrice: number;
  taxRate: number;
  stock: number;
  minStock: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface ProductCreateDto {
  code: string;
  barcode: string;
  name: string;
  description: string;
  categoryId: number;
  brandId: number;
  purchasePrice: number;
  salePrice: number;
  taxRate: number;
  stock: number;
  minStock: number;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5100/api/products';

  constructor(private http: HttpClient) { }

  getProducts(): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(this.apiUrl);
  }

  searchProducts(query: string): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(`${this.apiUrl}/search?q=${query}`);
  }

  createProduct(data: ProductCreateDto): Observable<ProductDto> {
    return this.http.post<ProductDto>(this.apiUrl, data);
  }

  updateProduct(id: number, data: ProductCreateDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>(`${this.apiUrl}/categories`);
  }

  getBrands(): Observable<BrandDto[]> {
    return this.http.get<BrandDto[]>(`${this.apiUrl}/brands`);
  }
}
