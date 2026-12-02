
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Category {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  products_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryPayload {
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active?: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly apiUrl = 'https://adamhomeb.onrender.com/categories';

  constructor(private http: HttpClient) {}

  getAdminCategories(): Observable<Category[]> {
    return this.http
      .get<ApiResponse<Category[]>>(`${this.apiUrl}/admin/all`)
      .pipe(map(response => response.data));
  }

  createCategory(payload: CategoryPayload): Observable<ApiResponse<Category>> {
    return this.http.post<ApiResponse<Category>>(
      this.apiUrl,
      payload
    );
  }

  updateCategory(
    id: number,
    payload: CategoryPayload
  ): Observable<ApiResponse<Category>> {
    return this.http.put<ApiResponse<Category>>(
      `${this.apiUrl}/${id}`,
      payload
    );
  }

  deleteCategory(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(
      `${this.apiUrl}/${id}`
    );
  }

  uploadCategoryImage(
  file: File
): Observable<ApiResponse<{ image_url: string; public_id: string }>> {
  const formData = new FormData();
  formData.append('image', file);

  return this.http.post<
    ApiResponse<{ image_url: string; public_id: string }>
  >('https://adamhomeb.onrender.com/images/category', formData);
}
}
