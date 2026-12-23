import { Component, EventEmitter, Input, Output, computed } from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [LucideAngularModule, TranslatePipe],
  template: `
    <div class="flex items-center gap-4 py-[10px] text-xs font-mono text-subtext">
      <span>
        {{ 'ADMIN.RANGE_OF' | t:{ start: rangeStart(), end: rangeEnd(), total: total } }}
      </span>

      <div class="flex items-center">
        <button
          type="button"
          (click)="prev.emit()"
          [disabled]="page <= 1 || loading"
          [attr.aria-label]="'COMMON.PREVIOUS' | t"
          class="w-10 h-10 bg-[#E5E7EB] hover:bg-[#D1D5DB] disabled:opacity-40 text-heading flex items-center justify-center rounded-s-[2px] border border-border cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <lucide-icon [img]="ChevronLeft" [size]="16"></lucide-icon>
        </button>

        <span class="h-10 px-4 flex items-center bg-white border-y border-border text-heading">
          {{ 'ADMIN.PAGE_OF' | t:{ page: page, total: totalPages } }}
        </span>

        <button
          type="button"
          (click)="next.emit()"
          [disabled]="page >= totalPages || loading"
          [attr.aria-label]="'COMMON.NEXT' | t"
          class="w-10 h-10 bg-[#E5E7EB] hover:bg-[#D1D5DB] disabled:opacity-40 text-heading flex items-center justify-center rounded-e-[2px] border border-border cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <lucide-icon [img]="ChevronRight" [size]="16"></lucide-icon>
        </button>
      </div>
    </div>
  `,
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() totalPages = 1;
  @Input() total = 0;
  @Input() limit = 12;
  @Input() loading = false;

  @Output() prev = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;

  readonly rangeStart = computed(() => {
    if (!this.total) return 0;
    return (this.page - 1) * this.limit + 1;
  });

  readonly rangeEnd = computed(() => {
    if (!this.total) return 0;
    return Math.min(this.page * this.limit, this.total);
  });
}
