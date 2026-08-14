import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login.component';
import { LayoutComponent } from './layout/layout.component';
import { authGuard } from './core/guards/auth.guard';
import { createGuard } from './core/guards/create.guard';
import { roleGuard } from './core/guards/role.guard';
import { homeLandingGuard } from './core/guards/home-landing.guard';
import { HomeLandingComponent } from './core/home-landing/home-landing.component';
import { READ_ACCESS } from './shared/auth/read-access';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'access-denied',
        loadComponent: () =>
          import('./core/access-denied/access-denied.component').then(
            (m) => m.AccessDeniedComponent,
          ),
      },
      {
        path: 'demo',
        canActivate: [roleGuard({ allow: READ_ACCESS['/demo'], redirectTo: '/access-denied' })],
        loadComponent: () =>
          import('./modules/demo-app/demo-app.component').then((m) => m.DemoAppComponent),
      },
      {
        path: 'dashboard',
        canActivate: [roleGuard({ allow: READ_ACCESS['/dashboard'], redirectTo: '/access-denied' })],
        loadComponent: () =>
          import('./modules/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'items',
        canActivate: [roleGuard({ allow: READ_ACCESS['/items'], redirectTo: '/access-denied' })],
        loadComponent: () =>
          import('./modules/items/items-list.component').then((m) => m.ItemsListComponent),
      },
      {
        path: 'items/new',
        canActivate: [createGuard('/items/new')],
        loadComponent: () =>
          import('./modules/items/items-detail.component').then((m) => m.ItemsDetailComponent),
      },
      {
        path: 'items/:id/view',
        loadComponent: () =>
          import('./modules/items/items-detail.component').then((m) => m.ItemsDetailComponent),
      },
      {
        path: 'items/:id/edit',
        loadComponent: () =>
          import('./modules/items/items-detail.component').then((m) => m.ItemsDetailComponent),
      },
      { path: '', pathMatch: 'full', canActivate: [homeLandingGuard], component: HomeLandingComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
