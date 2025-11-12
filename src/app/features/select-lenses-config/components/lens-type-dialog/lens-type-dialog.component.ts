import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, camera, checkmark, add } from 'ionicons/icons';
import { LensType } from '../../../../shared/models/lens-type.interface';
import { LensTypeService } from '../../services/lens-type.service';
import { environment } from '../../../../../environments/environment';
import { UiInputComponent } from '../../../../shared/components/ui-input/ui-input.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
  selector: 'app-lens-type-dialog',
  templateUrl: './lens-type-dialog.component.html',
  styleUrls: ['./lens-type-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    UiInputComponent,
    UiButtonComponent
  ]
})
export class LensTypeDialogComponent implements OnInit {
  @Input() lensType?: LensType;
  
  form!: FormGroup;
  isEditMode: boolean;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isUploading = false;
  uploadProgress = 0;
  apiUrl = environment.API_URL;
  imageUrl = environment.IMAGE_URL;

  constructor(
    private fb: FormBuilder,
    private lensTypeService: LensTypeService,
    private modalController: ModalController
  ) {
    this.isEditMode = !!this.lensType;
    addIcons({ close, camera, checkmark, add });
  }

  ngOnInit(): void {
    this.isEditMode = !!this.lensType;
    if (this.isEditMode && this.lensType?.image?.url) {
      this.imagePreview = `${this.imageUrl}${this.lensType.image.url}`;
    }
    
    this.form = this.fb.group({
      name: [this.lensType?.name || '', [Validators.required]],
      description: [this.lensType?.description || ''],
      price: [this.lensType?.price || 0, [Validators.required, Validators.min(0)]],
      sort: [this.lensType?.sort || 0, [Validators.required, Validators.min(0)]],
      usage: [this.lensType?.usage || ''],
      recommend: [this.lensType?.recommend || false],
      image: [this.lensType?.image || null]
    });
  }


  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedFile = file;
      this.createImagePreview(file);
    }
  }

  private createImagePreview(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async onSubmit(): Promise<void> {
    if (this.form.valid) {
      this.isUploading = true;
      this.uploadProgress = 0;

      try {
        let imageData = null;

        // Si se seleccionó una nueva imagen, subirla
        if (this.selectedFile) {
          const uploadResponse = await this.lensTypeService.uploadImage(this.selectedFile).toPromise();
          console.log('Upload response:', uploadResponse);
          if (uploadResponse && uploadResponse[0]) {
            imageData = uploadResponse[0].id;
          }
        }

        const formData = {
          ...this.form.value,
          image: imageData
        };

        // Si no hay nueva imagen y estamos editando, eliminar el campo image
        // para preservar la relación existente en Strapi
        if (!imageData && this.isEditMode && this.lensType?.image) {
          delete formData.image;
        }

        this.modalController.dismiss(formData, 'confirm');
      } catch (error) {
        console.error('Error uploading image:', error);
      } finally {
        this.isUploading = false;
      }
    }
  }

  onCancel(): void {
    this.modalController.dismiss(null, 'cancel');
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.form.patchValue({ image: null });
  }

  getFieldErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (control && control.errors && control.touched) {
      if (control.errors['required']) {
        switch (fieldName) {
          case 'name':
            return 'El nombre es requerido';
          case 'price':
            return 'El precio es requerido';
          case 'sort':
            return 'El orden es requerido';
          default:
            return 'Este campo es requerido';
        }
      }
      if (control.errors['min']) {
        return `${fieldName === 'price' ? 'El precio' : 'El orden'} debe ser mayor o igual a 0`;
      }
    }
    return '';
  }
} 