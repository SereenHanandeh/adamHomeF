import { Component } from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {

  sidebarOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  get adminName(): string {
    return this.authService.getUser()?.name || 'إدارة المتجر';
  }

  get adminEmail(): string {
    return this.authService.getUser()?.email || '';
  }

  get adminInitial(): string {
    return this.adminName.charAt(0).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
    this.sidebarOpen = false;

    this.router.navigate(
      ['/admin/login'],
      { replaceUrl: true }
    );
  }

}