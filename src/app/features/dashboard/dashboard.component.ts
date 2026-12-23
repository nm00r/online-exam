import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { NgClass, isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import {
  BookOpenCheck,
  GraduationCap,
  HelpCircle,
  LucideAngularModule,
  Pencil,
  Plus,
  Settings,
  Trash2,
} from 'lucide-angular';
import { Diploma } from '../../core/models/diploma.model';
import { Exam } from '../../core/models/exam.model';
import { Question } from '../../core/models/question.model';
import { ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../diplomas/store/diplomas.reducer';
import { ExamsActions } from '../exams/store/exams.actions';
import { examsFeature } from '../exams/store/exams.reducer';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgClass, ReactiveFormsModule, LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly Settings = Settings;
  readonly GraduationCap = GraduationCap;
  readonly BookOpenCheck = BookOpenCheck;
  readonly HelpCircle = HelpCircle;
  readonly Plus = Plus;
  readonly Pencil = Pencil;
  readonly Trash2 = Trash2;

  readonly diplomas = this.store.selectSignal(diplomasFeature.selectItems);
  readonly diplomasSaving = this.store.selectSignal(diplomasFeature.selectSaving);
  readonly diplomasError = this.store.selectSignal(diplomasFeature.selectError);

  readonly exams = this.store.selectSignal(examsFeature.selectExams);
  readonly questions = this.store.selectSignal(examsFeature.selectQuestions);
  readonly examsSaving = this.store.selectSignal(examsFeature.selectSaving);
  readonly examsError = this.store.selectSignal(examsFeature.selectError);

  readonly activeTab = signal<'diplomas' | 'exams' | 'questions'>('diplomas');
  readonly editingDiplomaId = signal<string | null>(null);
  readonly editingExamId = signal<string | null>(null);
  readonly editingQuestionId = signal<string | null>(null);
  readonly selectedExamId = signal('');

  readonly questionText = signal('');
  readonly answerTexts = signal<string[]>(['', '', '', '']);
  readonly correctAnswerIndex = signal(0);
  readonly questionFormError = signal('');

  readonly diplomaForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    image: ['', Validators.required],
  });

  readonly examForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    image: ['', Validators.required],
    duration: [30, [Validators.required, Validators.min(1)]],
    diplomaId: ['', Validators.required],
  });

  ngOnInit(): void {
    const initialTab = this.route.snapshot.data['tab'] as 'diplomas' | 'exams' | 'questions' | undefined;
    if (initialTab) {
      this.activeTab.set(initialTab);
    }
    this.breadcrumb.items.set([{ label: initialTab === 'exams' ? 'NAV.EXAMS' : 'NAV.DASHBOARD' }]);
    if (isPlatformBrowser(this.platformId)) {
      this.store.dispatch(DiplomasActions.loadDiplomas({ query: { page: 1, limit: 100 } }));
      this.store.dispatch(ExamsActions.loadExams({ query: { page: 1, limit: 100 } }));
    }
  }

  switchTab(tab: 'diplomas' | 'exams' | 'questions'): void {
    this.activeTab.set(tab);
    this.store.dispatch(DiplomasActions.clearError());
    this.store.dispatch(ExamsActions.clearError());
  }

  saveDiploma(): void {
    if (this.diplomaForm.invalid) return;
    const payload = this.diplomaForm.getRawValue();
    const editId = this.editingDiplomaId();

    if (editId) {
      this.store.dispatch(DiplomasActions.updateDiploma({ id: editId, payload }));
    } else {
      this.store.dispatch(DiplomasActions.createDiploma({ payload }));
    }
    this.resetDiplomaForm();
  }

  editDiploma(diploma: Diploma): void {
    this.editingDiplomaId.set(diploma.id);
    this.diplomaForm.patchValue({
      title: diploma.title,
      description: diploma.description,
      image: diploma.image,
    });
  }

  deleteDiploma(id: string): void {
    this.store.dispatch(DiplomasActions.deleteDiploma({ id }));
  }

  resetDiplomaForm(): void {
    this.editingDiplomaId.set(null);
    this.diplomaForm.reset({ title: '', description: '', image: '' });
  }

  saveExam(): void {
    if (this.examForm.invalid) return;
    const raw = this.examForm.getRawValue();
    const payload = { ...raw, duration: Number(raw.duration) };
    const editId = this.editingExamId();

    if (editId) {
      this.store.dispatch(ExamsActions.updateExam({ id: editId, payload }));
    } else {
      this.store.dispatch(ExamsActions.createExam({ payload }));
    }
    this.resetExamForm();
  }

  editExam(exam: Exam): void {
    this.editingExamId.set(exam.id);
    this.examForm.patchValue({
      title: exam.title,
      description: exam.description,
      image: exam.image,
      duration: exam.duration,
      diplomaId: exam.diplomaId,
    });
  }

  deleteExam(id: string): void {
    this.store.dispatch(ExamsActions.deleteExam({ id }));
  }

  resetExamForm(): void {
    this.editingExamId.set(null);
    this.examForm.reset({ title: '', description: '', image: '', duration: 30, diplomaId: '' });
  }

  onExamChange(event: Event): void {
    const examId = (event.target as HTMLSelectElement).value;
    this.selectedExamId.set(examId);
    this.resetQuestionForm();
    if (examId) {
      this.store.dispatch(ExamsActions.loadQuestions({ examId }));
    }
  }

  onQuestionTextInput(event: Event): void {
    this.questionText.set((event.target as HTMLInputElement).value);
  }

  onAnswerInput(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const updated = [...this.answerTexts()];
    updated[index] = value;
    this.answerTexts.set(updated);
  }

  saveQuestion(): void {
    this.questionFormError.set('');
    const examId = this.selectedExamId();
    if (!examId) {
      this.questionFormError.set('Please select an exam first.');
      return;
    }

    const text = this.questionText().trim();
    const filledAnswers = this.answerTexts()
      .map((ans, index) => ({
        text: ans.trim(),
        isCorrect: index === this.correctAnswerIndex(),
      }))
      .filter((a) => a.text.length > 0);

    if (!text || filledAnswers.length < 2) {
      this.questionFormError.set('Please enter the question and at least 2 answers.');
      return;
    }

    if (filledAnswers.filter((a) => a.isCorrect).length !== 1) {
      this.questionFormError.set('Please select one valid answer as correct.');
      return;
    }

    const payload = { text, answers: filledAnswers };
    const editId = this.editingQuestionId();

    if (editId) {
      this.store.dispatch(ExamsActions.updateQuestion({ id: editId, payload }));
    } else {
      this.store.dispatch(ExamsActions.createQuestion({ examId, payload }));
    }
    this.resetQuestionForm();
  }

  editQuestion(question: Question): void {
    this.editingQuestionId.set(question.id);
    this.questionText.set(question.text);
    const texts = question.answers.map((a) => a.text);
    while (texts.length < 4) texts.push('');
    this.answerTexts.set(texts);
    const correctIdx = question.answers.findIndex((a) => a.isCorrect);
    this.correctAnswerIndex.set(correctIdx >= 0 ? correctIdx : 0);
  }

  deleteQuestion(id: string): void {
    this.store.dispatch(ExamsActions.deleteQuestion({ id }));
  }

  resetQuestionForm(): void {
    this.editingQuestionId.set(null);
    this.questionText.set('');
    this.answerTexts.set(['', '', '', '']);
    this.correctAnswerIndex.set(0);
    this.questionFormError.set('');
  }
}
