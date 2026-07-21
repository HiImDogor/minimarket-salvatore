import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { LoginComponent } from './features/auth/login/login.component';
import { PosComponent } from './features/pos/pos.component';
import { ProductsComponent } from './features/products/products.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { PurchasesComponent } from './features/purchases/purchases.component';
import { ReportsComponent } from './features/reports/reports.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador'] } },
  { path: 'pos', component: PosComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador', 'Cajero'] } },
  { path: 'products', component: ProductsComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador'] } },
  { path: 'inventory', component: InventoryComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador'] } },
  { path: 'purchases', component: PurchasesComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador'] } },
  { path: 'reports', component: ReportsComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Administrador'] } },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
