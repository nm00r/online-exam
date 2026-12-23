import { Component, effect, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslationService } from '../../../../core/services/translation.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { PasswordInputComponent } from '../../../../shared/components/password-input/password-input.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { AccountActions } from '../../store/account.actions';
import { accountFeature } from '../../store/account.reducer';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pw && confirm && pw !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-change-password-form',
  standalone: true,
  imports: [ReactiveFormsModule, PasswordInputComponent, AlertComponent, TranslatePipe],
  templateUrl: './change-password-form.component.html',
})
export class ChangePasswordFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly i18n = inject(TranslationService);

  readonly loading = this.store.selectSignal(accountFeature.selectChangingPassword);
  readonly error = this.store.selectSignal(accountFeature.selectPasswordError);
  readonly updatedCount = this.store.selectSignal(accountFeature.selectPasswordUpdatedCount);
  readonly submitted = signal(false);

  private lastHandledCount = 0;

  readonly form = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator }
  );

  constructor() {
    effect(
      () => {
        const count = this.updatedCount();
        if (count > this.lastHandledCount) {
          this.lastHandledCount = count;
          this.submitted.set(false);
          this.form.reset();
        }
      },
      { allowSignalWrites: true }
    );
  }

  get currentPassword() {
    return this.form.controls.currentPassword;
  }

  get newPassword() {
    return this.form.controls.newPassword;
  }

  get confirmPassword() {
    return this.form.controls.confirmPassword;
  }

  get currentPasswordError(): string {
    if (!this.submitted()) return '';
    if (this.currentPassword.errors?.['required']) return this.i18n.t('VALIDATION.CURRENT_PW_REQUIRED');
    return '';
  }

  get newPasswordError(): string {
    if (!this.submitted()) return '';
    if (this.newPassword.errors?.['required']) return this.i18n.t('VALIDATION.NEW_PW_REQUIRED');
    if (this.newPassword.errors?.['minlength']) return this.i18n.t('VALIDATION.MIN_8_CHARS');
    return '';
  }

  get confirmPasswordError(): string {
    if (!this.submitted()) return '';
    if (this.confirmPassword.errors?.['required']) return this.i18n.t('VALIDATION.CONFIRM_PW_REQUIRED');
    if (this.form.errors?.['mismatch']) return this.i18n.t('VALIDATION.PW_MISMATCH');
    return '';
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;

    this.store.dispatch(
      AccountActions.changePassword({
        payload: this.form.getRawValue(),
      })
    );
  }
}
