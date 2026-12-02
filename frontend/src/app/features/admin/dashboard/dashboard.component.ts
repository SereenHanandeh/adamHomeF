
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  DashboardService,
  DashboardStats
} from '../../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule,RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  loading = true;
  errorMessage = '';

  stats: DashboardStats = {
    activeProducts: 0,
    inactiveProducts: 0,
    activeCategories: 0,
    lowStockProducts: 0,
    featuredProducts: 0
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardService.getDashboardStats().subscribe({
      next: (response) => {
        this.stats = response.stats;
        this.loading = false;
      },
      error: (error) => {
        console.error('Dashboard stats error:', error);

        this.errorMessage =
          error?.error?.message ||
          'تعذر تحميل إحصائيات لوحة التحكم.';

        this.loading = false;
      }
    });
  }
}
