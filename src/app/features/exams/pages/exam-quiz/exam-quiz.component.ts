import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { NgClass, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import {
  ChevronLeft,
  ChevronRight,
  FolderSearch,
  HelpCircle,
  LucideAngularModule,
  RotateCcw,
} from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { TranslationService } from '../../../../core/services/translation.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { ExamsActions } from '../../store/exams.actions';
import { examsFeature } from '../../store/exams.reducer';

@Component({
  selector: 'app-exam-quiz',
  standalone: true,
  imports: [NgClass, LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './exam-quiz.component.html',
})
export class ExamQuizComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly i18n = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;
  readonly HelpCircle = HelpCircle;
  readonly RotateCcw = RotateCcw;
  readonly FolderSearch = FolderSearch;

  readonly exam = this.store.selectSignal(examsFeature.selectSelectedExam);
  readonly questions = this.store.selectSignal(examsFeature.selectQuestions);
  readonly submissionResult = this.store.selectSignal(examsFeature.selectSubmissionResult);
  readonly loading = this.store.selectSignal(examsFeature.selectLoading);
  readonly submitting = this.store.selectSignal(examsFeature.selectSubmitting);
  readonly error = this.store.selectSignal(examsFeature.selectError);

  readonly currentIndex = signal(0);
  readonly selectedAnswers = signal<Record<string, string>>({});
  readonly remainingSeconds = signal(0);
  readonly totalDurationSeconds = signal(0);

  private startedAt = '';
  private timer?: ReturnType<typeof setInterval>;
  private sub = new Subscription();

  readonly currentQuestion = computed(() => this.questions()[this.currentIndex()] ?? null);

  readonly progressPercent = computed(() => {
    if (this.submissionResult()) return 100;
    const total = this.questions().length;
    if (!total) return 0;
    return ((this.currentIndex() + 1) / total) * 100;
  });

  readonly formattedTimer = computed(() => {
    const secs = Math.max(0, this.remainingSeconds());
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  });

  readonly timerPercent = computed(() => {
    const total = this.totalDurationSeconds();
    if (!total) return 0;
    return (this.remainingSeconds() / total) * 100;
  });

  readonly correctPercent = computed(() => {
    const result = this.submissionResult();
    if (!result || !result.submission.totalQuestions) return 0;
    return (result.submission.correctAnswers / result.submission.totalQuestions) * 100;
  });

  readonly quizHeaderTitle = computed(() => {
    const sub = this.submissionResult()?.submission;
    const title = sub?.exam?.title || sub?.examTitle || this.exam()?.title;
    return title
      ? this.i18n.t('EXAMS.TITLE_QUESTIONS', { title })
      : this.i18n.t('EXAMS.EXAM_QUESTIONS');
  });

  readonly quizSubTitle = computed(() => {
    const sub = this.submissionResult()?.submission;
    const diplomaTitle = this.exam()?.diploma?.title;
    const examTitle = sub?.exam?.title || sub?.examTitle || this.exam()?.title || '';
    return diplomaTitle ? `${diplomaTitle} - ${examTitle}` : examTitle;
  });

  ngOnInit(): void {
    this.store.dispatch(ExamsActions.clearError());

    const examId = this.route.snapshot.paramMap.get('examId');
    const submissionId = this.route.snapshot.paramMap.get('submissionId');

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (submissionId) {
      this.breadcrumb.items.set([
        { label: 'NAV.ACCOUNT_SETTINGS', route: '/account' },
        { label: 'EXAMS.RESULTS' },
      ]);
      const existing = this.submissionResult();
      if (!existing || existing.submission.id !== submissionId) {
        this.store.dispatch(ExamsActions.loadSubmissionById({ id: submissionId }));
      }
      this.sub.add(
        this.store.select(examsFeature.selectSubmissionResult).subscribe((result) => {
          if (result?.submission?.examId && !this.exam()) {
            this.store.dispatch(ExamsActions.loadExam({ id: result.submission.examId }));
          }
        })
      );
      return;
    }

    this.store.dispatch(ExamsActions.clearSubmissionResult());

    if (examId) {
      this.startedAt = new Date().toISOString();
      this.store.dispatch(ExamsActions.loadExam({ id: examId }));
      this.store.dispatch(ExamsActions.loadQuestions({ examId }));

      this.sub.add(
        this.store.select(examsFeature.selectSelectedExam).subscribe((loadedExam) => {
          if (!loadedExam || loadedExam.id !== examId) return;

          const result = this.submissionResult();
          const examTitle =
            result?.submission?.exam?.title || result?.submission?.examTitle || loadedExam.title;
          if (loadedExam.diploma?.title) {
            this.breadcrumb.items.set([
              { label: 'NAV.DIPLOMAS', route: '/diplomas' },
              { label: loadedExam.diploma.title, route: `/diplomas/${loadedExam.diplomaId}/exams` },
              { label: examTitle },
            ]);
          } else {
            this.breadcrumb.items.set([
              { label: 'NAV.DIPLOMAS', route: '/diplomas' },
              { label: examTitle },
            ]);
          }

          if (
            loadedExam.duration > 0 &&
            this.totalDurationSeconds() === 0 &&
            !this.submissionResult()
          ) {
            this.startTimer(loadedExam.duration);
          }
        })
      );
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    this.sub.unsubscribe();
  }

  private startTimer(durationMinutes: number): void {
    clearInterval(this.timer);
    const total = durationMinutes * 60;
    this.totalDurationSeconds.set(total);
    this.remainingSeconds.set(total);

    this.timer = setInterval(() => {
      if (this.remainingSeconds() > 1) {
        this.remainingSeconds.update((s) => s - 1);
      } else {
        this.remainingSeconds.set(0);
        clearInterval(this.timer);
        if (!this.submissionResult() && this.exam()) {
          this.submitExam();
        }
      }
    }, 1000);
  }

  selectAnswer(questionId: string, answerId: string): void {
    this.selectedAnswers.update((current) => ({
      ...current,
      [questionId]: answerId,
    }));
  }

  isSelected(questionId: string, answerId: string): boolean {
    return this.selectedAnswers()[questionId] === answerId;
  }

  previous(): void {
    if (this.currentIndex() > 0) {
      this.currentIndex.update((i) => i - 1);
    }
  }

  nextOrSubmit(): void {
    if (this.currentIndex() < this.questions().length - 1) {
      this.currentIndex.update((i) => i + 1);
    } else {
      this.submitExam();
    }
  }

  submitExam(): void {
    const examId = this.exam()?.id;
    if (!examId || this.submitting()) return;

    clearInterval(this.timer);
    const answers = Object.entries(this.selectedAnswers()).map(([questionId, answerId]) => ({
      questionId,
      answerId,
    }));

    this.store.dispatch(
      ExamsActions.submitExam({
        payload: {
          examId,
          answers,
          startedAt: this.startedAt || new Date().toISOString(),
        },
      })
    );
  }

  restart(): void {
    const examId = this.exam()?.id || this.submissionResult()?.submission.examId;
    this.store.dispatch(ExamsActions.clearSubmissionResult());
    this.currentIndex.set(0);
    this.selectedAnswers.set({});
    this.startedAt = new Date().toISOString();

    if (this.route.snapshot.paramMap.get('submissionId') && examId) {
      this.router.navigate(['/exams', examId]);
      return;
    }

    if (this.exam()?.duration) {
      this.startTimer(this.exam()!.duration);
    } else if (examId) {
      this.store.dispatch(ExamsActions.loadExam({ id: examId }));
      this.store.dispatch(ExamsActions.loadQuestions({ examId }));
    }
  }

  goBack(): void {
    const diplomaId = this.exam()?.diplomaId;
    if (diplomaId) {
      this.router.navigate(['/diplomas', diplomaId, 'exams']);
    } else {
      this.router.navigate(['/diplomas']);
    }
  }

  explore(): void {
    this.router.navigate(['/diplomas']);
  }
}
