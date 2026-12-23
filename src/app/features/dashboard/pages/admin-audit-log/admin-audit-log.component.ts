import { Component, OnInit, inject } from '@angular/core';
import { ClipboardList, LucideAngularModule } from 'lucide-angular';
import { BreadcrumbService } from '../../../../core/services/breadcrumb.service';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-audit-log',
  standalone: true,
  imports: [LucideAngularModule, TranslatePipe],
  template: `
    <div class="p-6 lg:p-8 flex flex-col gap-5">
      <div class="bg-primary text-white h-[76px] px-6 flex items-center gap-3 rounded-[2px]">
        <lucide-icon [img]="ClipboardList" [size]="26" [strokeWidth]="1.75"></lucide-icon>
        <h1 class="font-sans text-[24px] font-semibold leading-none">{{ 'ADMIN.AUDIT_LOG_TITLE' | t }}</h1>
      </div>

      <div class="bg-panel-from border border-border p-12 text-center font-mono text-sm text-subtext rounded-[2px]">
        {{ 'ADMIN.AUDIT_LOG_EMPTY' | t }}
      </div>
    </div>
  `,
})
export class AdminAuditLogComponent implements OnInit {
  private readonly breadcrumb = inject(BreadcrumbService);
  readonly ClipboardList = ClipboardList;

  ngOnInit(): void {
    this.breadcrumb.items.set([{ label: 'NAV.AUDIT_LOG' }]);
  }
}
