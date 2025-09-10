import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { RegistroClienteComponent } from './registro-cliente/registro-cliente';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroClienteComponent },
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then(m => m.DashboardComponent) },
  { path: '**', redirectTo: '/login' }
];
