import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import {
  ArrowDown01,
  ArrowDownAZ,
  ArrowUp01,
  ArrowUpAZ,
  ArrowUpDown,
  BookOpenCheck,
  CalendarArrowDown,
  CalendarArrowUp,
  Eye,
  HelpCircle,
  LucideAngularModule,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-angular';
import { Exam } from '../../../../core/models/exam.model';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { FilterPanelComponent } from '../../../../shared/components/filter-panel/filter-panel.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { authFeature } from '../../../auth/store/auth.reducer';
import { DiplomasActions } from '../../../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../../../diplomas/store/diplomas.reducer';
import { ExamsActions } from '../../../exams/store/exams.actions';
import { examsFeature } from '../../../exams/store/exams.reducer';

type SortBy = 'title' | 'createdAt' | 'questions';
type SortOrder = 'asc' | 'desc';

interface SortOption {
  labelKey: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
  icon: typeof ArrowDownAZ;
}

@Component({
  selector: 'app-admin-exams-list',
  standalone: true,
  imports: [
    LucideAngularModule,
    AlertComponent,
    ConfirmModalComponent,
    FilterPanelComponent,
    PaginationComponent,
    TranslatePipe,
  ],
  templateUrl: './admin-exams-list.component.html',
})
export class AdminExamsListComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject(ElementRef);

  readonly Plus = Plus;
  readonly SlidersHorizontal = SlidersHorizontal;
  readonly Minimize2 = Minimize2;
  readonly Maximize2 = Maximize2;
  readonly Search = Search;
  readonly ArrowUpDown = ArrowUpDown;
  readonly MoreHorizontal = MoreHorizontal;
  readonly Eye = Eye;
  readonly Pencil = Pencil;
  readonly Trash2 = Trash2;
  readonly HelpCircle = HelpCircle;
  readonly BookOpenCheck = BookOpenCheck;

  readonly sortOptions: SortOption[] = [
    { labelKey: 'ADMIN.SORT_TITLE_DESC', sortBy: 'title', sortOrder: 'desc', icon: ArrowDownAZ },
    { labelKey: 'ADMIN.SORT_TITLE_ASC', sortBy: 'title', sortOrder: 'asc', icon: ArrowUpAZ },
    { labelKey: 'ADMIN.SORT_QUESTIONS_DESC', sortBy: 'questions', sortOrder: 'desc', icon: ArrowDown01 },
    { labelKey: 'ADMIN.SORT_QUESTIONS_ASC', sortBy: 'questions', sortOrder: 'asc', icon: ArrowUp01 },
    { labelKey: 'ADMIN.SORT_NEWEST_DESC', sortBy: 'createdAt', sortOrder: 'desc', icon: CalendarArrowDown },
    { labelKey: 'ADMIN.SORT_NEWEST_ASC', sortBy: 'createdAt', sortOrder: 'asc', icon: CalendarArrowUp },
  ];

  readonly user = this.store.selectSignal(authFeature.selectUser);
  readonly isSuperAdmin = computed(() => this.user()?.role?.toUpperCase() === 'SUPER_ADMIN');

  readonly exams = this.store.selectSignal(examsFeature.selectExams);
  readonly metadata = this.store.selectSignal(examsFeature.selectExamsMetadata);
  readonly loading = this.store.selectSignal(examsFeature.selectLoading);
  readonly saving = this.store.selectSignal(examsFeature.selectSaving);
  readonly error = this.store.selectSignal(examsFeature.selectError);
  readonly diplomas = this.store.selectSignal(diplomasFeature.selectItems);

  readonly filtersExpanded = signal(true);
  readonly searchInput = signal('');
  readonly diplomaInput = signal('');
  readonly immutableInput = signal<'' | 'true' | 'false'>('');

  readonly appliedSearch = signal('');
  readonly appliedDiplomaId = signal('');
  readonly appliedImmutable = signal<boolean | undefined>(undefined);
  readonly sortBy = signal<SortBy>('createdAt');
  readonly sortOrder = signal<SortOrder>('desc');

  readonly sortMenuOpen = signal(false);
  readonly activeRowMenuId = signal<string | null>(null);
  readonly deleteTargetId = signal<string | null>(null);

  readonly rangeStart = computed(() => {
    const meta = this.metadata();
    if (!meta.total) return 0;
    return (meta.page - 1) * 12 + 1;
  });

  readonly rangeEnd = computed(() => {
    const meta = this.metadata();
    if (!meta.total) return 0;
    return Math.min(meta.page * 12, meta.total);
  });

  constructor() {
    this.actions$
      .pipe(ofType(ExamsActions.deleteExamSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deleteTargetId.set(null);
      });
  }

  ngOnInit(): void {
    this.breadcrumb.items.set([{ label: 'NAV.EXAMS' }]);
    this.store.dispatch(ExamsActions.clearError());
    if (isPlatformBrowser(this.platformId)) {
      this.store.dispatch(DiplomasActions.loadDiplomas({ query: { page: 1, limit: 100 } }));
      this.fetchPage(1);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.sortMenuOpen.set(false);
      this.activeRowMenuId.set(null);
    }
  }

  fetchPage(page: number): void {
    this.store.dispatch(
      ExamsActions.loadExams({
        query: {
          page,
          limit: 12,
          diplomaId: this.appliedDiplomaId() || undefined,
          immutable: this.appliedImmutable(),
          sortBy: this.sortBy(),
          sortOrder: this.sortOrder(),
          search: this.appliedSearch().trim() || undefined,
        },
        append: false,
      })
    );
  }

  prevPage(): void {
    const page = this.metadata().page;
    if (page > 1 && !this.loading()) {
      this.fetchPage(page - 1);
    }
  }

  nextPage(): void {
    const { page, totalPages } = this.metadata();
    if (page < totalPages && !this.loading()) {
      this.fetchPage(page + 1);
    }
  }

  toggleFilters(): void {
    this.filtersExpanded.update((v) => !v);
  }

  onSearchChange(event: Event): void {
    this.searchInput.set((event.target as HTMLInputElement).value);
  }

  onDiplomaChange(event: Event): void {
    this.diplomaInput.set((event.target as HTMLSelectElement).value);
  }

  onImmutableChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as '' | 'true' | 'false';
    this.immutableInput.set(value);
  }

  applyFilters(event?: Event): void {
    event?.preventDefault();
    this.appliedSearch.set(this.searchInput());
    this.appliedDiplomaId.set(this.diplomaInput());
    const imm = this.immutableInput();
    this.appliedImmutable.set(imm === '' ? undefined : imm === 'true');
    this.fetchPage(1);
  }

  clearFilters(): void {
    this.searchInput.set('');
    this.diplomaInput.set('');
    this.immutableInput.set('');
    this.appliedSearch.set('');
    this.appliedDiplomaId.set('');
    this.appliedImmutable.set(undefined);
    this.fetchPage(1);
  }

  toggleSortMenu(event: Event): void {
    event.stopPropagation();
    this.activeRowMenuId.set(null);
    this.sortMenuOpen.update((v) => !v);
  }

  selectSort(option: SortOption): void {
    this.sortBy.set(option.sortBy);
    this.sortOrder.set(option.sortOrder);
    this.sortMenuOpen.set(false);
    this.fetchPage(1);
  }

  isSortActive(option: SortOption): boolean {
    return this.sortBy() === option.sortBy && this.sortOrder() === option.sortOrder;
  }

  toggleRowMenu(event: Event, id: string): void {
    event.stopPropagation();
    this.sortMenuOpen.set(false);
    this.activeRowMenuId.update((cur) => (cur === id ? null : id));
  }

  canModify(exam: Exam): boolean {
    return !exam.immutable || this.isSuperAdmin();
  }

  addNew(): void {
    this.router.navigate(['/dashboard/exams/new']);
  }

  viewExam(exam: Exam): void {
    this.activeRowMenuId.set(null);
    this.router.navigate(['/dashboard/exams', exam.id]);
  }

  editExam(exam: Exam): void {
    if (!this.canModify(exam)) return;
    this.activeRowMenuId.set(null);
    this.router.navigate(['/dashboard/exams', exam.id, 'edit']);
  }

  addQuestions(exam: Exam): void {
    this.activeRowMenuId.set(null);
    this.router.navigate(['/dashboard/exams', exam.id, 'edit']);
  }

  openDeleteModal(exam: Exam): void {
    if (!this.canModify(exam)) return;
    this.activeRowMenuId.set(null);
    this.store.dispatch(ExamsActions.clearError());
    this.deleteTargetId.set(exam.id);
  }

  closeDeleteModal(): void {
    this.deleteTargetId.set(null);
  }

  confirmDelete(): void {
    const id = this.deleteTargetId();
    if (!id) return;
    this.store.dispatch(ExamsActions.deleteExam({ id }));
  }
}
