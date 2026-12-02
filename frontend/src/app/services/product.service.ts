
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  old_price: number | null;
  image_url: string | null;
  barcode: string | null;
  is_featured: boolean;
  is_active: boolean;
  category_id: number | null;
  category_name?: string | null;
  created_at?: string;
}

export interface ProductPayload {
  name: string;
  description: string | null;
  price: number;
  old_price: number | null;
  category_id: number | null;
  image_url: string | null;
  barcode: string | null;
  is_featured: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  sort_order: number;
}

export interface ProductImagesResponse {
  success: boolean;
  message?: string;
  images: ProductImage[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiUrl = 'https://adamhomeb.onrender.com';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http
      .get<ApiResponse<Product[]> | Product[]>(
        `${this.apiUrl}/products`
      )
      .pipe(map(response => this.extractArray<Product>(response)));
  }

  getAdminProducts(): Observable<Product[]> {
    return this.http
      .get<ApiResponse<Product[]>>(
        `${this.apiUrl}/products/admin/all`
      )
      .pipe(map(response => response.data ?? []));
  }

  getProductById(id: number): Observable<Product> {
    return this.http
      .get<ApiResponse<Product>>(
        `${this.apiUrl}/products/${id}`
      )
      .pipe(map(response => response.data));
  }

  createProduct(payload: ProductPayload): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(
      `${this.apiUrl}/products`,
      payload
    );
  }

  

  updateProduct(
    id: number,
    payload: ProductPayload
  ): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(
      `${this.apiUrl}/products/${id}`,
      payload
    );
  }

  deleteProduct(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(
      `${this.apiUrl}/products/${id}`
    );
  }

  restoreProduct(id: number): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(
      `${this.apiUrl}/products/${id}/restore`,
      {}
    );
  }

  getCategories(): Observable<any[]> {
    return this.http
      .get<any>(`${this.apiUrl}/categories`)
      .pipe(map(response => this.extractArray(response)));
  }

  private extractArray<T>(response: any): T[] {
    if (Array.isArray(response)) {
      return response;
    }

    const data = response?.data ?? response?.products ?? response?.categories;
    return Array.isArray(data) ? data : [];
  }

uploadProductImages(productId: number, files: File[]): Observable<ProductImagesResponse> {
  const formData = new FormData();

  files.forEach(file => {
    formData.append('images', file);
  });

  return this.http.post<ProductImagesResponse>(
    `${this.apiUrl}/images/product/${productId}`,
    formData
  );
}

getProductImages(productId: number): Observable<ProductImagesResponse> {
  return this.http.get<ProductImagesResponse>(
    `${this.apiUrl}/images/product/${productId}`
  );
}

deleteProductImage(imageId: number): Observable<{
  success: boolean;
  message?: string;
}> {
  return this.http.delete<{
    success: boolean;
    message?: string;
  }>(`${this.apiUrl}/images/${imageId}`);
}
}
