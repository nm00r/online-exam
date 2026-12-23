import { Component, OnDestroy, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  Check,
  ChevronLeft,
  Lock,
  LogOut,
  LucideAngularModule,
  User as UserIcon,
  UserCircle,
} from 'lucide-angular';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { AuthActions } from '../auth/store/auth.actions';
import { ChangeEmailModalComponent } from './components/change-email-modal/change-email-modal.component';
import { ChangePasswordFormComponent } from './components/change-password-form/change-password-form.component';
import { DeleteAccountModalComponent } from './components/delete-account-modal/delete-account-modal.component';
import { ProfileFormComponent } from './components/profile-form/profile-form.component';
import { AccountActions } from './store/account.actions';
import { accountFeature } from './store/account.reducer';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    LucideAngularModule,
    TranslatePipe,
    ProfileFormComponent,
    ChangePasswordFormComponent,
    ChangeEmailModalComponent,
    DeleteAccountModalComponent,
  ],
  templateUrl: './account.component.html',
})
export class AccountComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly ChevronLeft = ChevronLeft;
  readonly UserIcon = UserIcon;
  readonly UserCircle = UserCircle;
  readonly Lock = Lock;
  readonly LogOut = LogOut;
  readonly Check = Check;

  readonly activeTab = signal<'profile' | 'password'>('profile');
  readonly loading = this.store.selectSignal(accountFeature.selectLoading);
  readonly toastMessage = this.store.selectSignal(accountFeature.selectToastMessage);

  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const msg = this.toastMessage();
      clearTimeout(this.toastTimer);
      if (msg && isPlatformBrowser(this.platformId)) {
        this.toastTimer = setTimeout(() => {
          this.store.dispatch(AccountActions.clearToast());
        }, 3500);
      }
    });
  }

  ngOnInit(): void {
    this.updateBreadcrumb('profile');
    this.store.dispatch(AccountActions.clearErrors());
    if (isPlatformBrowser(this.platformId)) {
      this.store.dispatch(AccountActions.loadProfile());
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.toastTimer);
  }

  selectTab(tab: 'profile' | 'password'): void {
    if (this.activeTab() === tab) return;
    this.activeTab.set(tab);
    this.updateBreadcrumb(tab);
    this.store.dispatch(AccountActions.clearErrors());
  }

  goBack(): void {
    if (this.activeTab() === 'password') {
      this.selectTab('profile');
      return;
    }
    this.router.navigate(['/diplomas']);
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }

  private updateBreadcrumb(tab: 'profile' | 'password'): void {
    if (tab === 'password') {
      this.breadcrumb.items.set([{ label: 'NAV.ACCOUNT' }, { label: 'ACCOUNT.CHANGE_PASSWORD' }]);
    } else {
      this.breadcrumb.items.set([{ label: 'NAV.ACCOUNT' }]);
    }
  }
}
