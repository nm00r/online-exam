import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AlertTriangle, LucideAngularModule, X } from 'lucide-angular';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { AlertComponent } from '../alert/alert.component';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [LucideAngularModule, AlertComponent, TranslatePipe],
  templateUrl: './confirm-modal.component.html',
})
export class ConfirmModalComponent {
  @Input() open = false;
  @Input() title = '';
  @Input() description = '';
  @Input() confirmLabel = 'COMMON.DELETE';
  @Input() loadingLabel = 'COMMON.DELETING';
  @Input() loading = false;
  @Input() error = '';
  @Output() confirmed = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  readonly X = X;
  readonly AlertTriangle = AlertTriangle;

  onClose(): void {
    this.closed.emit();
  }

  onConfirm(): void {
    this.confirmed.emit();
  }
}
