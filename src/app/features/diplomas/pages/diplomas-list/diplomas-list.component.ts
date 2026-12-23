import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  ChevronDown,
  GraduationCap,
  LucideAngularModule,
  Search,
  X,
} from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../../store/diplomas.actions';
import { diplomasFeature } from '../../store/diplomas.reducer';

@Component({
  selector: 'app-diplomas-list',
  standalone: true,
  imports: [LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './diplomas-list.component.html',
})
export class DiplomasListComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly GraduationCap = GraduationCap;
  readonly ChevronDown = ChevronDown;
  readonly Search = Search;
  readonly X = X;

  readonly diplomas = this.store.selectSignal(diplomasFeature.selectItems);
  readonly metadata = this.store.selectSignal(diplomasFeature.selectMetadata);
  readonly loading = this.store.selectSignal(diplomasFeature.selectLoading);
  readonly error = this.store.selectSignal(diplomasFeature.selectError);

  readonly searchQuery = signal('');
  readonly hasMore = computed(() => this.metadata().page < this.metadata().totalPages);

  ngOnInit(): void {
    this.breadcrumb.items.set([{ label: 'NAV.DIPLOMAS' }]);
    if (isPlatformBrowser(this.platformId)) {
      this.fetchPage(1, false);
    }
  }

  fetchPage(page: number, append: boolean): void {
    this.store.dispatch(
      DiplomasActions.loadDiplomas({
        query: {
          page,
          limit: 6,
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
    this.fetchPage(1, false);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.fetchPage(1, false);
  }

  loadMore(): void {
    if (this.loading() || !this.hasMore()) return;
    this.fetchPage(this.metadata().page + 1, true);
  }

  openDiploma(diplomaId: string): void {
    this.router.navigate(['/diplomas', diplomaId, 'exams']);
  }
}
