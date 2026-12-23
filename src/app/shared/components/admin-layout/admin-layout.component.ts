import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  BookOpenCheck,
  ClipboardList,
  FolderCode,
  GraduationCap,
  LogOut,
  LucideAngularModule,
  Menu,
  MoreVertical,
  User as UserIcon,
  X,
} from 'lucide-angular';
import { BreadcrumbService } from '../../../core/services/breadcrumb.service';
import { AuthActions } from '../../../features/auth/store/auth.actions';
import { authFeature } from '../../../features/auth/store/auth.reducer';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { LangToggleComponent } from '../lang-toggle/lang-toggle.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterModule, LucideAngularModule, TranslatePipe, LangToggleComponent],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  readonly breadcrumbService = inject(BreadcrumbService);

  readonly FolderCode = FolderCode;
  readonly GraduationCap = GraduationCap;
  readonly BookOpenCheck = BookOpenCheck;
  readonly UserIcon = UserIcon;
  readonly ClipboardList = ClipboardList;
  readonly MoreVertical = MoreVertical;
  readonly LogOut = LogOut;
  readonly Menu = Menu;
  readonly X = X;

  readonly user = this.store.selectSignal(authFeature.selectUser);
  readonly menuOpen = signal(false);
  readonly mobileSidebarOpen = signal(false);

  readonly userInitials = computed(() => {
    const u = this.user();
    if (!u) return 'U';
    const first = u.firstName?.charAt(0) ?? u.username?.charAt(0) ?? 'U';
    const last = u.lastName?.charAt(0) ?? '';
    return `${first}${last}`.toUpperCase();
  });

  toggleUserMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeUserMenu(): void {
    this.menuOpen.set(false);
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update((open) => !open);
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  goToAccount(): void {
    this.menuOpen.set(false);
    this.mobileSidebarOpen.set(false);
    this.router.navigate(['/account']);
  }

  goToUserView(): void {
    this.menuOpen.set(false);
    this.mobileSidebarOpen.set(false);
    this.router.navigate(['/diplomas']);
  }

  logout(): void {
    this.menuOpen.set(false);
    this.mobileSidebarOpen.set(false);
    this.store.dispatch(AuthActions.logout());
  }
}
