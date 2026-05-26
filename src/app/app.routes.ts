import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { statusGuard } from './core/guards/status.guard';
import { pendingGuard } from './core/guards/pending.guard';
import { superadminGuard } from './core/guards/superadmin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup.component').then((m) => m.SignupComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'signup/invite',
    loadComponent: () =>
      import('./features/auth/signup-invite/signup-invite.component').then((m) => m.SignupInviteComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password.component').then((m) => m.ResetPasswordComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'pending',
    loadComponent: () => import('./features/auth/pending/pending.component').then((m) => m.PendingComponent),
    canActivate: [pendingGuard]
  },
  {
    path: '',
    loadComponent: () => import('./shared/layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/transactions/list/transaction-list.component').then((m) => m.TransactionListComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'transactions/add',
        loadComponent: () =>
          import('./features/transactions/add-edit/add-edit-transaction.component').then(
            (m) => m.AddEditTransactionComponent
          ),
        canActivate: [statusGuard]
      },
      {
        path: 'transactions/:id/edit',
        loadComponent: () =>
          import('./features/transactions/add-edit/add-edit-transaction.component').then(
            (m) => m.AddEditTransactionComponent
          ),
        canActivate: [statusGuard]
      },
      {
        path: 'transactions/:id',
        loadComponent: () =>
          import('./features/transactions/detail/transaction-detail.component').then(
            (m) => m.TransactionDetailComponent
          ),
        canActivate: [statusGuard]
      },
      {
        path: 'savings',
        loadComponent: () => import('./features/savings/list/savings-list.component').then((m) => m.SavingsListComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'savings/add',
        loadComponent: () =>
          import('./features/savings/add-edit/add-edit-goal.component').then((m) => m.AddEditGoalComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'savings/:id/edit',
        loadComponent: () =>
          import('./features/savings/add-edit/add-edit-goal.component').then((m) => m.AddEditGoalComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'savings/:id',
        loadComponent: () =>
          import('./features/savings/detail/goal-detail.component').then((m) => m.GoalDetailComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.component').then((m) => m.ReportsComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'settings/profile',
        loadComponent: () =>
          import('./features/settings/profile/profile-settings.component').then((m) => m.ProfileSettingsComponent),
        canActivate: [statusGuard]
      },
      {
        path: 'settings/categories',
        loadComponent: () =>
          import('./features/settings/categories/category-management.component').then(
            (m) => m.CategoryManagementComponent
          ),
        canActivate: [statusGuard]
      },
      {
        path: 'settings/budget',
        loadComponent: () =>
          import('./features/settings/budget/budget-settings.component').then((m) => m.BudgetSettingsComponent),
        canActivate: [statusGuard]
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' }
    ]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    canActivate: [authGuard, superadminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/admin-users.component').then((m) => m.AdminUsersComponent)
      },
      {
        path: 'invites',
        loadComponent: () => import('./features/admin/invites/admin-invites.component').then((m) => m.AdminInvitesComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
