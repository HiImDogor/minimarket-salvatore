import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  const expectedRoles = route.data['roles'] as Array<string>;
  const userRole = authService.isAdmin() ? 'Administrador' : (authService.isCashier() ? 'Cajero' : '');

  if (expectedRoles && !expectedRoles.includes(userRole)) {
    // Si es cajero lo mandamos al POS, sino al login
    if (userRole === 'Cajero') {
      router.navigate(['/pos']);
    } else {
      router.navigate(['/login']);
    }
    return false;
  }

  return true;
};
