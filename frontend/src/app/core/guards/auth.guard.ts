
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.getUser();
  const isAdmin =
    user &&
    ['admin', 'super_admin'].includes(user.role);

  if (authService.isLoggedIn() && isAdmin) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};
