import { Injectable, signal } from '@angular/core';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  items = signal<BreadcrumbItem[]>([{ label: 'Diplomas' }]);
}
