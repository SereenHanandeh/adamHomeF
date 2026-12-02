
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardStats {
  activeProducts: number;
  inactiveProducts: number;
  activeCategories: number;
  lowStockProducts: number;
  featuredProducts: number;
}

interface DashboardResponse {
  message: string;
  stats: DashboardStats;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = 'https://adamhomeb.onrender.com/dashboard';

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.apiUrl}/`);
  }
}
