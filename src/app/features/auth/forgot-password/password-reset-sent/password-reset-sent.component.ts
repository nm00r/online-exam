import { Component } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { LucideAngularModule, ArrowLeft } from 'lucide-angular';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-password-reset-sent',
  standalone: true,
  imports: [RouterModule, LucideAngularModule, TranslatePipe],
  templateUrl: './password-reset-sent.component.html',
})
export class PasswordResetSentComponent {
  readonly ArrowLeft = ArrowLeft;
  email: string;

  constructor(private route: ActivatedRoute) {
    this.email = this.route.snapshot.queryParamMap.get('email') || 'user@example.com';
  }
}
