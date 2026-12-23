import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { AdminLayoutComponent } from './shared/components/admin-layout/admin-layout.component';
import { AuthLayoutComponent } from './shared/components/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './shared/components/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent),
      },
      {
        path: 'forgot-password',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/auth/forgot-password/forgot-password.component').then(
                m => m.ForgotPasswordComponent
              ),
          },
          {
            path: 'sent',
            loadComponent: () =>
              import('./features/auth/forgot-password/password-reset-sent/password-reset-sent.component').then(
                m => m.PasswordResetSentComponent
              ),
          },
        ],
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component').then(
            m => m.ResetPasswordComponent
          ),
      },
      {
        path: 'register',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/auth/register/register-email/register-email.component').then(
                m => m.RegisterEmailComponent
              ),
          },
          {
            path: 'verify-otp',
            loadComponent: () =>
              import('./features/auth/register/register-otp/register-otp.component').then(
                m => m.RegisterOtpComponent
              ),
          },
          {
            path: 'user-info',
            loadComponent: () =>
              import('./features/auth/register/register-user-info/register-user-info.component').then(
                m => m.RegisterUserInfoComponent
              ),
          },
          {
            path: 'password',
            loadComponent: () =>
              import('./features/auth/register/register-password/register-password.component').then(
                m => m.RegisterPasswordComponent
              ),
          },
        ],
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'diplomas',
        loadComponent: () =>
          import('./features/diplomas/pages/diplomas-list/diplomas-list.component').then(
            m => m.DiplomasListComponent
          ),
      },
      {
        path: 'diplomas/:diplomaId/exams',
        loadComponent: () =>
          import('./features/exams/pages/exams-list/exams-list.component').then(
            m => m.ExamsListComponent
          ),
      },
      {
        path: 'exams',
        loadComponent: () =>
          import('./features/exams/pages/exams-list/exams-list.component').then(
            m => m.ExamsListComponent
          ),
      },
      {
        path: 'exams/:examId',
        loadComponent: () =>
          import('./features/exams/pages/exam-quiz/exam-quiz.component').then(
            m => m.ExamQuizComponent
          ),
      },
      {
        path: 'submissions/:submissionId',
        loadComponent: () =>
          import('./features/exams/pages/exam-quiz/exam-quiz.component').then(
            m => m.ExamQuizComponent
          ),
      },
      {
        path: 'account',
        loadComponent: () =>
          import('./features/account/account.component').then(m => m.AccountComponent),
      },
      { path: '', redirectTo: 'diplomas', pathMatch: 'full' },
    ],
  },
  {
    path: 'dashboard',
    component: AdminLayoutComponent,
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: 'diplomas',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-diplomas-list/admin-diplomas-list.component').then(
            m => m.AdminDiplomasListComponent
          ),
      },
      {
        path: 'diplomas/new',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-diploma-form/admin-diploma-form.component').then(
            m => m.AdminDiplomaFormComponent
          ),
      },
      {
        path: 'diplomas/:id/edit',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-diploma-form/admin-diploma-form.component').then(
            m => m.AdminDiplomaFormComponent
          ),
      },
      {
        path: 'diplomas/:id',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-diploma-view/admin-diploma-view.component').then(
            m => m.AdminDiplomaViewComponent
          ),
      },
      {
        path: 'exams',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-exams-list/admin-exams-list.component').then(
            m => m.AdminExamsListComponent
          ),
      },
      {
        path: 'exams/new',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-exam-form/admin-exam-form.component').then(
            m => m.AdminExamFormComponent
          ),
      },
      {
        path: 'exams/:id/edit',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-exam-form/admin-exam-form.component').then(
            m => m.AdminExamFormComponent
          ),
      },
      {
        path: 'exams/:id',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-exam-view/admin-exam-view.component').then(
            m => m.AdminExamViewComponent
          ),
      },
      {
        path: 'audit-log',
        loadComponent: () =>
          import('./features/dashboard/pages/admin-audit-log/admin-audit-log.component').then(
            m => m.AdminAuditLogComponent
          ),
      },
      { path: '', redirectTo: 'diplomas', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '/diplomas' },
];
