import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthPanelComponent } from '../auth-panel/auth-panel.component';
import { LangToggleComponent } from '../lang-toggle/lang-toggle.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, AuthPanelComponent, LangToggleComponent],
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {}
