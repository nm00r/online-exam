import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { ImagePlus, LucideAngularModule, Trash2, UploadCloud } from 'lucide-angular';
import { TranslationService } from '../../../core/services/translation.service';
import { UploadService } from '../../../core/services/upload.service';
import { extractErrorMessage } from '../../../core/utils/http.utils';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [LucideAngularModule, TranslatePipe],
  templateUrl: './image-upload.component.html',
})
export class ImageUploadComponent {
  private readonly uploadService = inject(UploadService);
  private readonly i18n = inject(TranslationService);

  @Input() value = '';
  @Input() altText = '';
  @Input() hasError = false;
  @Input() compact = false;

  @Output() valueChange = new EventEmitter<string>();
  @Output() uploadingChange = new EventEmitter<boolean>();
  @Output() uploadErrorChange = new EventEmitter<string>();

  readonly ImagePlus = ImagePlus;
  readonly UploadCloud = UploadCloud;
  readonly Trash2 = Trash2;

  readonly uploading = signal(false);
  readonly dragging = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.handleFile(file);
    }
    input.value = '';
  }

  remove(): void {
    this.valueChange.emit('');
  }

  private handleFile(file: File): void {
    this.uploading.set(true);
    this.uploadingChange.emit(true);
    this.uploadErrorChange.emit('');

    this.uploadService.uploadImage(file).subscribe({
      next: (url) => {
        this.uploading.set(false);
        this.uploadingChange.emit(false);
        if (url) {
          this.valueChange.emit(url);
        } else {
          this.uploadErrorChange.emit(this.i18n.t('ADMIN.UPLOAD_FAILED'));
        }
      },
      error: (err) => {
        this.uploading.set(false);
        this.uploadingChange.emit(false);
        this.uploadErrorChange.emit(
          extractErrorMessage(err, this.i18n.t('ADMIN.UPLOAD_FAILED'))
        );
      },
    });
  }
}
