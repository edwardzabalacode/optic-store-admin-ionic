import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ActionSheetController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.scss'
})
export class ImageUploadComponent {
  @Input() multiple: boolean = true;
  @Input() maxFileSize: number = 5000000; // 5MB
  @Output() filesSelected = new EventEmitter<{ previewUrl: string; file: File }[]>();

  uploadedImages: { previewUrl: string; file: File; name: string }[] = [];
  uploading: boolean = false;
  errorMessage: string = '';

  constructor(
    private actionSheetController: ActionSheetController,
    private toastController: ToastController
  ) {}

  async showImageOptions(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Seleccionar Imágenes',
      buttons: [
        {
          text: 'Tomar Foto',
          icon: 'camera',
          handler: () => {
            this.capturePhoto();
          }
        },
        {
          text: 'Seleccionar de Galería',
          icon: 'images',
          handler: () => {
            this.selectFromGallery();
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  private capturePhoto(): void {
    // TODO: Implementar captura de foto con Capacitor Camera
    this.showToast('Función de cámara pendiente de implementar', 'warning');
  }

  private selectFromGallery(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = this.multiple;
    input.accept = 'image/*';
    input.onchange = (event) => this.onFilesSelected(event);
    input.click();
  }

  onFilesSelected(event: Event): void {
    this.errorMessage = '';
    const input = event.target as HTMLInputElement;
    const files = input.files;
    
    if (!files) return;
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!this.validateFile(file)) {
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const imageData = {
          previewUrl: e.target.result,
          file: file,
          name: file.name
        };
        
        this.uploadedImages.push(imageData);
        this.emitFilesSelected();
      };
      reader.readAsDataURL(file);
    }
    
    // Reset input
    input.value = '';
  }

  removeImage(imageToRemove: { previewUrl: string; file: File; name: string }): void {
    this.uploadedImages = this.uploadedImages.filter(img => img !== imageToRemove);
    this.emitFilesSelected();
  }

  private validateFile(file: File): boolean {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Solo se permiten archivos de imagen';
      return false;
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      this.errorMessage = `El archivo es demasiado grande. Máximo ${this.maxFileSize / 1000000}MB`;
      return false;
    }

    return true;
  }

  private emitFilesSelected(): void {
    const filesData = this.uploadedImages.map(img => ({
      previewUrl: img.previewUrl,
      file: img.file
    }));
    this.filesSelected.emit(filesData);
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
} 