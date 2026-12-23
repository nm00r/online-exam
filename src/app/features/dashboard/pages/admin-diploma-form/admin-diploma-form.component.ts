import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { LucideAngularModule, Save, X } from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../../../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../../../diplomas/store/diplomas.reducer';

@Component({
  selector: 'app-admin-diploma-form',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, AlertComponent, ImageUploadComponent, TranslatePipe],
  templateUrl: './admin-diploma-form.component.html',
})
export class AdminDiplomaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly X = X;
  readonly Save = Save;

  readonly diploma = this.store.selectSignal(diplomasFeature.selectSelectedDiploma);
  readonly saving = this.store.selectSignal(diplomasFeature.selectSaving);
  readonly error = this.store.selectSignal(diplomasFeature.selectError);

  readonly isEdit = signal(false);
  readonly submitted = signal(false);
  readonly uploading = signal(false);
  readonly uploadError = signal('');

  private diplomaId = '';

  readonly form = this.fb.nonNullable.group({
    image: ['', Validators.required],
    title: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor() {
    effect(
      () => {
        const d = this.diploma();
        if (this.isEdit() && d && d.id === this.diplomaId) {
          this.form.patchValue({
            image: d.image ?? '',
            title: d.title ?? '',
            description: d.description ?? '',
          });
        }
      },
      { allowSignalWrites: true }
    );

    this.actions$
      .pipe(
        ofType(DiplomasActions.createDiplomaSuccess, DiplomasActions.updateDiplomaSuccess),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.router.navigate(['/dashboard/diplomas']);
      });
  }

  get image() {
    return this.form.controls.image;
  }

  get title() {
    return this.form.controls.title;
  }

  get description() {
    return this.form.controls.description;
  }

  ngOnInit(): void {
    this.diplomaId = this.route.snapshot.paramMap.get('id') ?? '';
    const editing = !!this.diplomaId;
    this.isEdit.set(editing);

    this.breadcrumb.items.set([
      { label: 'NAV.DIPLOMAS', route: '/dashboard/diplomas' },
      { label: editing ? 'ADMIN.EDIT_DIPLOMA' : 'ADMIN.ADD_NEW_DIPLOMA' },
    ]);

    this.store.dispatch(DiplomasActions.clearError());

    if (editing && isPlatformBrowser(this.platformId)) {
      this.store.dispatch(DiplomasActions.loadDiploma({ id: this.diplomaId }));
    }
  }

  onImageChange(url: string): void {
    this.form.patchValue({ image: url });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/diplomas']);
  }

  onSave(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.uploading()) return;

    const payload = this.form.getRawValue();
    if (this.isEdit()) {
      this.store.dispatch(DiplomasActions.updateDiploma({ id: this.diplomaId, payload }));
    } else {
      this.store.dispatch(DiplomasActions.createDiploma({ payload }));
    }
  }
}
