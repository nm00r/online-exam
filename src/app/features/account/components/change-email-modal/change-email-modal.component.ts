import { Component, OnDestroy, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ChevronRight, LucideAngularModule, X } from 'lucide-angular';
import { TranslationService } from '../../../../core/services/translation.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { StepperComponent } from '../../../../shared/components/stepper/stepper.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { AccountActions } from '../../store/account.actions';
import { accountFeature } from '../../store/account.reducer';

@Component({
  selector: 'app-change-email-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, StepperComponent, AlertComponent, TranslatePipe],
  templateUrl: './change-email-modal.component.html',
})
export class ChangeEmailModalComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly i18n = inject(TranslationService);

  readonly X = X;
  readonly ChevronRight = ChevronRight;

  readonly open = this.store.selectSignal(accountFeature.selectEmailModalOpen);
  readonly step = this.store.selectSignal(accountFeature.selectEmailStep);
  readonly pendingEmail = this.store.selectSignal(accountFeature.selectPendingNewEmail);
  readonly requesting = this.store.selectSignal(accountFeature.selectRequestingEmail);
  readonly confirming = this.store.selectSignal(accountFeature.selectConfirmingEmail);
  readonly error = this.store.selectSignal(accountFeature.selectEmailError);

  readonly submitted = signal(false);
  readonly otp = signal<string[]>(['', '', '', '', '', '']);
  readonly otpError = signal('');
  readonly resendSeconds = signal(60);

  private timer?: ReturnType<typeof setInterval>;

  readonly emailForm = this.fb.nonNullable.group({
    newEmail: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    effect(
      () => {
        const isOpen = this.open();
        const currentStep = this.step();

        if (isOpen && currentStep === 1) {
          this.otp.set(['', '', '', '', '', '']);
          this.otpError.set('');
          this.startTimer();
        } else {
          this.stopTimer();
        }

        if (!isOpen) {
          this.submitted.set(false);
          this.emailForm.reset();
        }
      },
      { allowSignalWrites: true }
    );
  }

  get newEmail() {
    return this.emailForm.controls.newEmail;
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    this.resendSeconds.set(60);
    this.timer = setInterval(() => {
      if (this.resendSeconds() > 0) {
        this.resendSeconds.update((s) => s - 1);
      } else {
        this.stopTimer();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  close(): void {
    this.store.dispatch(AccountActions.closeEmailModal());
  }

  editEmail(): void {
    this.store.dispatch(AccountActions.setEmailStep({ step: 0 }));
  }

  onRequestCode(): void {
    this.submitted.set(true);
    if (this.emailForm.invalid) return;

    this.store.dispatch(
      AccountActions.requestEmailChange({
        newEmail: this.emailForm.getRawValue().newEmail.trim(),
      })
    );
  }

  onKeyUp(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '');
    const nextOtp = [...this.otp()];
    nextOtp[index] = val.slice(-1);
    input.value = nextOtp[index];
    this.otp.set(nextOtp);
    this.otpError.set('');

    if (nextOtp[index] && index < 5) {
      document.getElementById(`email-otp-${index + 1}`)?.focus();
    } else if (event.key === 'Backspace' && !val && index > 0) {
      document.getElementById(`email-otp-${index - 1}`)?.focus();
    }
  }

  onPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? '';
    if (!pasted) return;
    event.preventDefault();

    const nextOtp = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      nextOtp[i] = pasted[i];
    }
    this.otp.set(nextOtp);
    this.otpError.set('');
    const focusIndex = Math.min(pasted.length, 5);
    document.getElementById(`email-otp-${focusIndex}`)?.focus();
  }

  onVerify(): void {
    const code = this.otp().join('');
    if (code.length < 6) {
      this.otpError.set(this.i18n.t('VALIDATION.OTP_REQUIRED'));
      return;
    }

    this.store.dispatch(AccountActions.confirmEmailChange({ code }));
  }

  resend(): void {
    if (this.resendSeconds() > 0 || !this.pendingEmail()) return;
    this.startTimer();
    this.store.dispatch(
      AccountActions.requestEmailChange({ newEmail: this.pendingEmail() })
    );
  }
}
