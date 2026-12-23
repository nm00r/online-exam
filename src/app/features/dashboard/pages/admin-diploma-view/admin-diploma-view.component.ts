import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { Ban, GraduationCap, LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { DiplomasActions } from '../../../diplomas/store/diplomas.actions';
import { diplomasFeature } from '../../../diplomas/store/diplomas.reducer';

@Component({
  selector: 'app-admin-diploma-view',
  standalone: true,
  imports: [LucideAngularModule, AlertComponent, ConfirmModalComponent, TranslatePipe],
  templateUrl: './admin-diploma-view.component.html',
})
export class AdminDiplomaViewComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly breadcrumb = inject(BreadcrumbService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly Ban = Ban;
  readonly Pencil = Pencil;
  readonly Trash2 = Trash2;
  readonly GraduationCap = GraduationCap;

  readonly diploma = this.store.selectSignal(diplomasFeature.selectSelectedDiploma);
  readonly loading = this.store.selectSignal(diplomasFeature.selectLoading);
  readonly saving = this.store.selectSignal(diplomasFeature.selectSaving);
  readonly error = this.store.selectSignal(diplomasFeature.selectError);

  readonly deleteModalOpen = signal(false);

  private diplomaId = '';

  constructor() {
    effect(
      () => {
        const d = this.diploma();
        if (d && d.id === this.diplomaId) {
          this.breadcrumb.items.set([
            { label: 'NAV.DIPLOMAS', route: '/dashboard/diplomas' },
            { label: d.title },
          ]);
        }
      },
      { allowSignalWrites: true }
    );

    this.actions$
      .pipe(ofType(DiplomasActions.deleteDiplomaSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deleteModalOpen.set(false);
        this.router.navigate(['/dashboard/diplomas']);
      });
  }

  ngOnInit(): void {
    this.diplomaId = this.route.snapshot.paramMap.get('id') ?? '';
    this.breadcrumb.items.set([{ label: 'NAV.DIPLOMAS', route: '/dashboard/diplomas' }]);
    this.store.dispatch(DiplomasActions.clearError());

    if (this.diplomaId && isPlatformBrowser(this.platformId)) {
      this.store.dispatch(DiplomasActions.loadDiploma({ id: this.diplomaId }));
    }
  }

  edit(): void {
    const d = this.diploma();
    if (!d || d.immutable) return;
    this.router.navigate(['/dashboard/diplomas', d.id, 'edit']);
  }

  openDelete(): void {
    const d = this.diploma();
    if (!d || d.immutable) return;
    this.store.dispatch(DiplomasActions.clearError());
    this.deleteModalOpen.set(true);
  }

  closeDelete(): void {
    this.deleteModalOpen.set(false);
  }

  confirmDelete(): void {
    if (!this.diplomaId) return;
    this.store.dispatch(DiplomasActions.deleteDiploma({ id: this.diplomaId }));
  }
}
