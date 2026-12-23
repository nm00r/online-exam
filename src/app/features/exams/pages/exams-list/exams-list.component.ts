import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { SlicePipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import {
  ArrowRight,
  BookOpenCheck,
  ChevronLeft,
  Clock,
  HelpCircle,
  LucideAngularModule,
  Search,
  X,
} from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { TranslationService } from '../../../../core/services/translation.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../../../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../../../diplomas/store/diplomas.reducer';
import { ExamsActions } from '../../store/exams.actions';
import { examsFeature } from '../../store/exams.reducer';

@Component({
  selector: 'app-exams-list',
  standalone: true,
  imports: [SlicePipe, RouterModule, LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './exams-list.component.html',
})
export class ExamsListComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly i18n = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly ChevronLeft = ChevronLeft;
  readonly BookOpenCheck = BookOpenCheck;
  readonly HelpCircle = HelpCircle;
  readonly Clock = Clock;
  readonly ArrowRight = ArrowRight;
  readonly Search = Search;
  readonly X = X;

  readonly exams = this.store.selectSignal(examsFeature.selectExams);
  readonly metadata = this.store.selectSignal(examsFeature.selectExamsMetadata);
  readonly loading = this.store.selectSignal(examsFeature.selectLoading);
  readonly error = this.store.selectSignal(examsFeature.selectError);
  readonly selectedDiploma = this.store.selectSignal(diplomasFeature.selectSelectedDiploma);

  readonly diplomaId = signal<string | undefined>(undefined);
  readonly searchQuery = signal('');
  readonly expandedDescriptions = signal<Record<string, boolean>>({});

  readonly hasMore = computed(() => this.metadata().page < this.metadata().totalPages);
  readonly headerTitle = computed(() => {
    const diplomaTitle = this.selectedDiploma()?.title || this.exams()[0]?.diploma?.title;
    return diplomaTitle
      ? this.i18n.t('EXAMS.DIPLOMA_EXAMS', { title: diplomaTitle })
      : this.i18n.t('EXAMS.TITLE');
  });

  private sub?: Subscription;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('diplomaId') ?? undefined;
    this.diplomaId.set(id);

    this.breadcrumb.items.set([
      { label: 'NAV.DIPLOMAS', route: '/diplomas' },
      { label: 'NAV.EXAMS' },
    ]);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (id) {
      this.store.dispatch(DiplomasActions.loadDiploma({ id }));
      this.sub = this.store.select(diplomasFeature.selectSelectedDiploma).subscribe((diploma) => {
        if (diploma) {
          this.breadcrumb.items.set([
            { label: 'NAV.DIPLOMAS', route: '/diplomas' },
            { label: diploma.title },
            { label: 'NAV.EXAMS' },
          ]);
        }
      });
    }

    this.fetchPage(1, false);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  fetchPage(page: number, append: boolean): void {
    this.store.dispatch(
      ExamsActions.loadExams({
        query: {
          diplomaId: this.diplomaId(),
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
    this.fetchPage(1, false);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.fetchPage(1, false);
  }

  toggleExpand(examId: string): void {
    this.expandedDescriptions.update((current) => ({
      ...current,
      [examId]: !current[examId],
    }));
  }

  isExpanded(examId: string): boolean {
    return !!this.expandedDescriptions()[examId];
  }

  loadMore(): void {
    if (this.loading() || !this.hasMore()) return;
    this.fetchPage(this.metadata().page + 1, true);
  }

  startExam(examId: string): void {
    this.router.navigate(['/exams', examId]);
  }
}
