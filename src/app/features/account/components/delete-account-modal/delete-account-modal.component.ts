import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { AccountActions } from '../../store/account.actions';
import { accountFeature } from '../../store/account.reducer';

@Component({
  selector: 'app-delete-account-modal',
  standalone: true,
  imports: [ConfirmModalComponent],
  template: `
    <app-confirm-modal
      [open]="open()"
      title="ACCOUNT.DELETE_CONFIRM_TITLE"
      description="ACCOUNT.DELETE_CONFIRM_DESC"
      confirmLabel="ACCOUNT.YES_DELETE"
      [loading]="deleting()"
      [error]="error() ?? ''"
      (closed)="close()"
      (confirmed)="confirm()"
    ></app-confirm-modal>
  `,
})
export class DeleteAccountModalComponent {
  private readonly store = inject(Store);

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
