import { Routes } from '@angular/router';

import { StoreLayoutComponent } from './layouts/store-layout/store-layout.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';

import { HomeComponent } from './features/store/home/home.component';
import { LoginComponent } from './features/auth/login/login.component';
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';

import { ProductListComponent } from './features/admin/products/product-list/product-list.component';

import { authGuard } from './core/guards/auth.guard';

import { ProductFormComponent } from './features/admin/products/product-form/product-form.component';
import { CategoriesComponent } from './features/admin/categories/categories.component';

export const routes: Routes = [
  // واجهة المتجر
  {
    path: '',
    component: StoreLayoutComponent,
    children: [
      {
        path: '',
        component: HomeComponent,
      },
    ],
  },

  // تسجيل دخول الإدارة - بدون حماية
  {
    path: 'admin/login',
    component: LoginComponent,
  },

  // صفحات الإدارة - محمية
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'products',
        component: ProductListComponent,
      },
      { path: 'products/new', component: ProductFormComponent },
      { path: 'products/edit/:id', component: ProductFormComponent },
      {
        path: 'categories',
        component: CategoriesComponent,
      },
    ],
  },

  // أي مسار غير معروف
  {
    path: '**',
    redirectTo: '',
  },
];
