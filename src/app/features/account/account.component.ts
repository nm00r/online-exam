import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  ChevronRight,
  Clock,
  LucideAngularModule,
  Search,
  User as UserIcon,
  X,
} from 'lucide-angular';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { authFeature } from '../auth/store/auth.reducer';
import { ExamsActions } from '../exams/store/exams.actions';
import { examsFeature } from '../exams/store/exams.reducer';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, AlertComponent],
  templateUrl: './account.component.html',
})
export class AccountComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly UserIcon = UserIcon;
  readonly Search = Search;
  readonly X = X;
  readonly Clock = Clock;
  readonly ChevronRight = ChevronRight;

  readonly user = this.store.selectSignal(authFeature.selectUser);
  readonly submissions = this.store.selectSignal(examsFeature.selectSubmissions);
  readonly metadata = this.store.selectSignal(examsFeature.selectSubmissionsMetadata);
  readonly loading = this.store.selectSignal(examsFeature.selectLoading);
  readonly error = this.store.selectSignal(examsFeature.selectError);

  readonly searchQuery = signal('');
  readonly hasMore = computed(() => this.metadata().page < this.metadata().totalPages);

  ngOnInit(): void {
    this.breadcrumb.items.set([{ label: 'Account Settings' }]);
    if (isPlatformBrowser(this.platformId)) {
      this.fetchSubmissions(1, false);
    }
  }

  fetchSubmissions(page: number, append: boolean): void {
    this.store.dispatch(
      ExamsActions.loadSubmissions({
        query: {
          page,
          limit: 12,
          search: this.searchQuery().trim() || undefined,
        },
        append,
      })
    );
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.fetchSubmissions(1, false);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.fetchSubmissions(1, false);
  }

  loadMore(): void {
    if (this.loading() || !this.hasMore()) return;
    this.fetchSubmissions(this.metadata().page + 1, true);
  }

  viewSubmission(submissionId: string): void {
    this.router.navigate(['/submissions', submissionId]);
  }
}
