
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'https://adamhomeb.onrender.com/auth';

  constructor(private http: HttpClient) {}

  login(credentials: {
    email: string;
    password: string;
  }): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap((response) => {
        const data = response?.data ?? response;
        const token = data?.token ?? data?.accessToken;
        const user = data?.user;

        if (!token) {
          throw new Error('لم يرجع الخادم رمز تسجيل الدخول.');
        }

        localStorage.setItem('token', token);

        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getUser(): any {
    const user = localStorage.getItem('user');

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  }
}
