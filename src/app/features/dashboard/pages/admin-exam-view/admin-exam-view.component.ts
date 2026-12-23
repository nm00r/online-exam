import { Component, OnInit, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import {
  ArrowUpDown,
  Ban,
  BookOpenCheck,
  ExternalLink,
  LucideAngularModule,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { authFeature } from '../../../auth/store/auth.reducer';
import { ExamsActions } from '../../../exams/store/exams.actions';
import { examsFeature } from '../../../exams/store/exams.reducer';

@Component({
  selector: 'app-admin-exam-view',
  standalone: true,
  imports: [RouterModule, LucideAngularModule, AlertComponent, ConfirmModalComponent, TranslatePipe],
  templateUrl: './admin-exam-view.component.html',
})
export class AdminExamViewComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly Ban = Ban;
  readonly Pencil = Pencil;
  readonly Trash2 = Trash2;
  readonly Plus = Plus;
  readonly ExternalLink = ExternalLink;
  readonly ArrowUpDown = ArrowUpDown;
  readonly MoreHorizontal = MoreHorizontal;
  readonly BookOpenCheck = BookOpenCheck;

  readonly user = this.store.selectSignal(authFeature.selectUser);
  readonly isSuperAdmin = computed(() => this.user()?.role?.toUpperCase() === 'SUPER_ADMIN');

  readonly exam = this.store.selectSignal(examsFeature.selectSelectedExam);
  readonly questions = this.store.selectSignal(examsFeature.selectQuestions);
  readonly loading = this.store.selectSignal(examsFeature.selectLoading);
  readonly saving = this.store.selectSignal(examsFeature.selectSaving);
  readonly error = this.store.selectSignal(examsFeature.selectError);

  readonly deleteModalOpen = signal(false);
  readonly questionSortAsc = signal(true);

  readonly canModify = computed(() => {
    const e = this.exam();
    return !!e && (!e.immutable || this.isSuperAdmin());
  });

  readonly sortedQuestions = computed(() => {
    const list = [...this.questions()];
    const asc = this.questionSortAsc();
    return list.sort((a, b) => (asc ? a.text.localeCompare(b.text) : b.text.localeCompare(a.text)));
  });

  private examId = '';

  constructor() {
    effect(
      () => {
        const e = this.exam();
        if (e && e.id === this.examId) {
          this.breadcrumb.items.set([
            { label: 'NAV.EXAMS', route: '/dashboard/exams' },
            { label: e.title },
          ]);
        }
      },
      { allowSignalWrites: true }
    );

    this.actions$
      .pipe(ofType(ExamsActions.deleteExamSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deleteModalOpen.set(false);
        this.router.navigate(['/dashboard/exams']);
      });
  }

  ngOnInit(): void {
    this.examId = this.route.snapshot.paramMap.get('id') ?? '';
    this.breadcrumb.items.set([{ label: 'NAV.EXAMS', route: '/dashboard/exams' }]);
    this.store.dispatch(ExamsActions.clearError());

    if (this.examId && isPlatformBrowser(this.platformId)) {
      this.store.dispatch(ExamsActions.loadExam({ id: this.examId }));
      this.store.dispatch(ExamsActions.loadQuestions({ examId: this.examId }));
    }
  }

  toggleQuestionSort(): void {
    this.questionSortAsc.update((v) => !v);
  }

  edit(): void {
    const e = this.exam();
    if (!e || !this.canModify()) return;
    this.router.navigate(['/dashboard/exams', e.id, 'edit']);
  }

  goToAddQuestions(): void {
    if (!this.examId) return;
    this.router.navigate(['/dashboard/exams', this.examId, 'edit']);
  }

  openDelete(): void {
    if (!this.canModify()) return;
    this.store.dispatch(ExamsActions.clearError());
    this.deleteModalOpen.set(true);
  }

  closeDelete(): void {
    this.deleteModalOpen.set(false);
  }

  confirmDelete(): void {
    if (!this.examId) return;
    this.store.dispatch(ExamsActions.deleteExam({ id: this.examId }));
  }
}
