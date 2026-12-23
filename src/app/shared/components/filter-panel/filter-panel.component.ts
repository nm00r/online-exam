import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { LucideAngularModule, Maximize2, Minimize2, Search, SlidersHorizontal } from 'lucide-angular';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [LucideAngularModule, TranslatePipe],
  templateUrl: './filter-panel.component.html',
})
export class FilterPanelComponent {
  @Input() search = '';
  @Input() searchPlaceholder = 'ADMIN.SEARCH_BY_TITLE';

  @Output() searchChange = new EventEmitter<string>();
  @Output() apply = new EventEmitter<void>();
  @Output() clear = new EventEmitter<void>();

  readonly SlidersHorizontal = SlidersHorizontal;
  readonly Minimize2 = Minimize2;
  readonly Maximize2 = Maximize2;
  readonly Search = Search;

  readonly expanded = signal(true);

  toggle(): void {
    this.expanded.update((v) => !v);
  }

  onSearchInput(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.apply.emit();
  }
}
