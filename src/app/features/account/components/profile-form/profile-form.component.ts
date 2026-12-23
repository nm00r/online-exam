import { Component, ElementRef, HostListener, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { allCountries, CountryData } from 'country-telephone-data';
import { ChevronsUpDown, LucideAngularModule, Pencil } from 'lucide-angular';
import { DEFAULT_COUNTRY, formatPhoneNumber, parsePhoneNumber } from '../../../../core/utils/phone.utils';
import { TranslationService } from '../../../../core/services/translation.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { authFeature } from '../../../auth/store/auth.reducer';
import { AccountActions } from '../../store/account.actions';
import { accountFeature } from '../../store/account.reducer';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './profile-form.component.html',
})
export class ProfileFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly elementRef = inject(ElementRef);
  private readonly i18n = inject(TranslationService);

  readonly Pencil = Pencil;
  readonly ChevronsUpDown = ChevronsUpDown;

  readonly user = this.store.selectSignal(authFeature.selectUser);
  readonly saving = this.store.selectSignal(accountFeature.selectSavingProfile);
  readonly error = this.store.selectSignal(accountFeature.selectError);

  readonly submitted = signal(false);
  readonly phoneError = signal('');

  readonly countries = allCountries;
  readonly selectedCountry = signal<CountryData>(DEFAULT_COUNTRY);
  readonly dropdownOpen = signal(false);
  readonly searchQuery = signal('');

  readonly filteredCountries = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.countries;
    return this.countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.dialCode.includes(q)
    );
  });

  readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phone: [''],
  });

  constructor() {
    effect(
      () => {
        const currentUser = this.user();
        if (!currentUser) return;

        const { country, localNumber } = parsePhoneNumber(currentUser.phone);
        this.selectedCountry.set(country);
        this.form.patchValue(
          {
            firstName: currentUser.firstName ?? '',
            lastName: currentUser.lastName ?? '',
            phone: localNumber,
          },
          { emitEvent: false }
        );
      },
      { allowSignalWrites: true }
    );
  }

  get firstName() {
    return this.form.controls.firstName;
  }

  get lastName() {
    return this.form.controls.lastName;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.dropdownOpen() && !this.elementRef.nativeElement.contains(event.target)) {
      this.dropdownOpen.set(false);
    }
  }

  toggleDropdown(): void {
    this.dropdownOpen.update((open) => !open);
    if (!this.dropdownOpen()) {
      this.searchQuery.set('');
    }
  }

  selectCountry(country: CountryData): void {
    this.selectedCountry.set(country);
    this.dropdownOpen.set(false);
    this.searchQuery.set('');
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  openChangeEmail(): void {
    this.store.dispatch(AccountActions.openEmailModal());
  }

  openDeleteAccount(): void {
    this.store.dispatch(AccountActions.openDeleteModal());
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.phoneError.set('');
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    const { phone, error } = formatPhoneNumber(raw.phone, this.selectedCountry());
    if (error) {
      this.phoneError.set(this.i18n.t(error));
      return;
    }

    const profilePhoto = this.user()?.profilePhoto;
    this.store.dispatch(
      AccountActions.updateProfile({
        payload: {
          firstName: raw.firstName.trim(),
          lastName: raw.lastName.trim(),
          phone,
          ...(profilePhoto ? { profilePhoto } : {}),
        },
      })
    );
  }
}
