import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { ExternalLink, LucideAngularModule, MoreHorizontal, Plus, Save, X } from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../../../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../../../diplomas/store/diplomas.reducer';
import { ExamsActions } from '../../../exams/store/exams.actions';
import { examsFeature } from '../../../exams/store/exams.reducer';

@Component({
  selector: 'app-admin-exam-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterModule,
    LucideAngularModule,
    AlertComponent,
    ImageUploadComponent,
    TranslatePipe,
  ],
  templateUrl: './admin-exam-form.component.html',
})
export class AdminExamFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly X = X;
  readonly Save = Save;
  readonly Plus = Plus;
  readonly ExternalLink = ExternalLink;
  readonly MoreHorizontal = MoreHorizontal;

  readonly exam = this.store.selectSignal(examsFeature.selectSelectedExam);
  readonly questions = this.store.selectSignal(examsFeature.selectQuestions);
  readonly diplomas = this.store.selectSignal(diplomasFeature.selectItems);
  readonly saving = this.store.selectSignal(examsFeature.selectSaving);
  readonly error = this.store.selectSignal(examsFeature.selectError);

  readonly isEdit = signal(false);
  readonly submitted = signal(false);
  readonly uploading = signal(false);
  readonly uploadError = signal('');

  private examId = '';

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    diplomaId: ['', Validators.required],
    image: ['', Validators.required],
    description: ['', Validators.required],
    duration: [20, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    effect(
      () => {
        const e = this.exam();
        if (this.isEdit() && e && e.id === this.examId) {
          this.form.patchValue({
            title: e.title ?? '',
            diplomaId: e.diplomaId ?? '',
            image: e.image ?? '',
            description: e.description ?? '',
            duration: e.duration ?? 20,
          });
          this.breadcrumb.items.set([
            { label: 'NAV.EXAMS', route: '/dashboard/exams' },
            { label: e.title, route: `/dashboard/exams/${e.id}` },
            { label: 'COMMON.EDIT' },
          ]);
        }
      },
      { allowSignalWrites: true }
    );

    this.actions$
      .pipe(
        ofType(ExamsActions.createExamSuccess, ExamsActions.updateExamSuccess),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.router.navigate(['/dashboard/exams']);
      });
  }

  get title() {
    return this.form.controls.title;
  }

  get diplomaId() {
    return this.form.controls.diplomaId;
  }

  get image() {
    return this.form.controls.image;
  }

  get description() {
    return this.form.controls.description;
  }

  get duration() {
    return this.form.controls.duration;
  }

  ngOnInit(): void {
    this.examId = this.route.snapshot.paramMap.get('id') ?? '';
    const editing = !!this.examId;
    this.isEdit.set(editing);

    this.breadcrumb.items.set([
      { label: 'NAV.EXAMS', route: '/dashboard/exams' },
      { label: editing ? 'ADMIN.EDIT_EXAM' : 'ADMIN.CREATE_NEW_EXAM' },
    ]);

    this.store.dispatch(ExamsActions.clearError());

    if (isPlatformBrowser(this.platformId)) {
      this.store.dispatch(DiplomasActions.loadDiplomas({ query: { page: 1, limit: 100 } }));
      if (editing) {
        this.store.dispatch(ExamsActions.loadExam({ id: this.examId }));
        this.store.dispatch(ExamsActions.loadQuestions({ examId: this.examId }));
      }
    }
  }

  onImageChange(url: string): void {
    this.form.patchValue({ image: url });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/exams']);
  }

  onSave(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.uploading()) return;

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      duration: Number(raw.duration),
    };

    if (this.isEdit()) {
      this.store.dispatch(ExamsActions.updateExam({ id: this.examId, payload }));
    } else {
      this.store.dispatch(ExamsActions.createExam({ payload }));
    }
  }
}
