
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  submitLogin(): void {
    if (this.loading) return;

    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'أدخلي البريد الإلكتروني وكلمة المرور.';
      return;
    }

    this.loading = true;

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: (response) => {
        const user =
          response?.data?.user ??
          response?.user ??
          this.authService.getUser();

        if (!user || !['admin', 'super_admin'].includes(user.role)) {
          this.authService.logout();
          this.errorMessage = 'هذا الحساب غير مخوّل لدخول لوحة الإدارة.';
          this.loading = false;
          return;
        }

        this.router.navigate(['/admin/dashboard']);
      },
      error: (error) => {
        console.error('Login error:', error);

        this.errorMessage =
          error?.error?.message ||
          error?.error?.error ||
          'تعذر تسجيل الدخول. تحققي من البيانات واتصال الخادم.';

        this.loading = false;
      }
    });
  }
}
