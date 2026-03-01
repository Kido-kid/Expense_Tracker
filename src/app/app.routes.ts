import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { settingsGuard } from './core/guards/settings-guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/authn/login/login').then(m => m.Login) },
  { path: 'settings', loadComponent: () => import('./features/settings/settings').then(m => m.SettingsComponent), canActivate: [authGuard] },
  { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard), canActivate: [authGuard, settingsGuard] },
  { path: 'expenses', loadComponent: () => import('./features/expenses-view/expenses-view').then(m => m.ExpensesView), canActivate: [authGuard, settingsGuard] },
  { path: 'analytics', loadComponent: () => import('./features/analytics/analytics').then(m => m.Analytics), canActivate: [authGuard, settingsGuard] },
  { path: '**', redirectTo: '/dashboard' }
];
