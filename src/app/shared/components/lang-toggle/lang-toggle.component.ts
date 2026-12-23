import { Component, Input, inject } from '@angular/core';
import { Globe, LucideAngularModule } from 'lucide-angular';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-lang-toggle',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <button
      type="button"
      (click)="i18n.toggleLang()"
      [class]="
        variant === 'dark'
          ? 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-white/20 text-white/85 hover:text-white hover:bg-white/10 text-xs font-mono transition-colors cursor-pointer'
          : 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-border bg-white text-heading hover:border-primary hover:text-primary text-xs font-mono transition-colors cursor-pointer'
      "
    >
      <lucide-icon [img]="Globe" [size]="14"></lucide-icon>
      <span>{{ i18n.lang() === 'en' ? 'العربية' : 'English' }}</span>
    </button>
  `,
})
export class LangToggleComponent {
  @Input() variant: 'light' | 'dark' = 'light';

  readonly i18n = inject(TranslationService);
  readonly Globe = Globe;
}
