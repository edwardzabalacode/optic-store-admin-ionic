import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, camera, checkmark, add } from 'ionicons/icons';
import { LensPackage } from '../../../../shared/models/lens-package.interface';
import { LensPackageService } from '../../services/lens-package.service';
import { environment } from '../../../../../environments/environment';
import { UiInputComponent } from '../../../../shared/components/ui-input/ui-input.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
  selector: 'app-lens-package-dialog',
  templateUrl: './lens-package-dialog.component.html',
  styleUrls: ['./lens-package-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    UiInputComponent,
    UiButtonComponent
  ]
})
export class LensPackageDialogComponent implements OnInit {
  @Input() lensPackage?: LensPackage;
  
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
    private lensPackageService: LensPackageService,
    private modalController: ModalController
  ) {
    this.isEditMode = !!this.lensPackage;
    addIcons({ close, camera, checkmark, add });
  }

  ngOnInit(): void {
    this.isEditMode = !!this.lensPackage;
    if (this.isEditMode && this.lensPackage?.image?.url) {
      this.imagePreview = `${this.imageUrl}${this.lensPackage.image.url}`;
    }
    
    this.form = this.fb.group({
      title: [this.lensPackage?.title || '', [Validators.required]],
      description: [this.lensPackage?.description || ''],
      image: [this.lensPackage?.image || null],
      sort: [this.lensPackage?.sort || 0, [Validators.required, Validators.min(0)]]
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

        if (this.selectedFile) {
          const uploadResponse = await this.lensPackageService.uploadImage(this.selectedFile).toPromise();
          if (uploadResponse && uploadResponse[0]) {
            imageData = {
              id: uploadResponse[0].id,
              url: uploadResponse[0].url
            };
          }
        }

        const formData = {
          ...this.form.value,
          image: imageData
        };

        if (!imageData && this.lensPackage?.image) {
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
          case 'title':
            return 'El nombre es requerido';
          case 'sort':
            return 'El orden es requerido';
          default:
            return 'Este campo es requerido';
        }
      }
      if (control.errors['min']) {
        return 'El orden debe ser mayor o igual a 0';
      }
    }
    return '';
  }
} 