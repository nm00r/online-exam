import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AlertTriangle, LucideAngularModule, X } from 'lucide-angular';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { AccountActions } from '../../store/account.actions';
import { accountFeature } from '../../store/account.reducer';

@Component({
  selector: 'app-delete-account-modal',
  standalone: true,
  imports: [LucideAngularModule, AlertComponent],
  templateUrl: './delete-account-modal.component.html',
})
export class DeleteAccountModalComponent {
  private readonly store = inject(Store);

  readonly X = X;
  readonly AlertTriangle = AlertTriangle;

  readonly open = this.store.selectSignal(accountFeature.selectDeleteModalOpen);
  readonly deleting = this.store.selectSignal(accountFeature.selectDeletingAccount);
  readonly error = this.store.selectSignal(accountFeature.selectDeleteError);

  close(): void {
    this.store.dispatch(AccountActions.closeDeleteModal());
  }

  confirm(): void {
    this.store.dispatch(AccountActions.deleteAccount());
  }
}
