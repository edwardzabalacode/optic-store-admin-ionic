import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, camera, checkmark, add } from 'ionicons/icons';
import { LensUsage } from '../../../../shared/models/lens-usage.interface';
import { LensUsageService } from '../../services/lens-usage.service';
import { LensTypeService } from '../../services/lens-type.service';
import { LensType } from '../../../../shared/models/lens-type.interface';
import { environment } from '../../../../../environments/environment';
import { UiInputComponent } from '../../../../shared/components/ui-input/ui-input.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
  selector: 'app-lens-usage-dialog',
  templateUrl: './lens-usage-dialog.component.html',
  styleUrls: ['./lens-usage-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    UiInputComponent,
    UiButtonComponent
  ]
})
export class LensUsageDialogComponent implements OnInit {
  @Input() lensUsage?: LensUsage;
  
  form!: FormGroup;
  isEditMode: boolean;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isUploading = false;
  uploadProgress = 0;
  apiUrl = environment.API_URL;
  imageUrl = environment.IMAGE_URL;
  lensTypes: LensType[] = [];

  constructor(
    private fb: FormBuilder,
    private lensUsageService: LensUsageService,
    private lensTypeService: LensTypeService,
    private modalController: ModalController
  ) {
    this.isEditMode = !!this.lensUsage;
    addIcons({ close, camera, checkmark, add });
  }

  ngOnInit(): void {
    this.isEditMode = !!this.lensUsage;
    if (this.isEditMode && this.lensUsage?.image?.url) {
      this.imagePreview = `${this.imageUrl}${this.lensUsage.image.url}`;
    }
    
    this.loadLensTypes();
    this.form = this.fb.group({
      title: [this.lensUsage?.title || '', [Validators.required]],
      description: [this.lensUsage?.description || ''],
      image: [this.lensUsage?.image || null],
      sort: [this.lensUsage?.sort || 0, [Validators.required, Validators.min(0)]],
      lens_types: [this.lensUsage?.lens_types?.map(lt => lt.id) || [], [Validators.required]],
      has_distance_config: [this.lensUsage?.has_distance_config || false]
    });
  }

  loadLensTypes(): void {
    this.lensTypeService.getLensTypes().subscribe({
      next: (response) => {
        this.lensTypes = response.data;
      },
      error: (error) => {
        console.error('Error al cargar tipos de lentes:', error);
      }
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
        const formData = { ...this.form.value };

        if (this.selectedFile) {
          const uploadResponse = await this.lensUsageService.uploadImage(this.selectedFile).toPromise();
          if (uploadResponse && uploadResponse[0]) {
            formData.image = {
              id: uploadResponse[0].id,
              url: uploadResponse[0].url
            };
          }
        } else {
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
          case 'lens_types':
            return 'Debes seleccionar al menos un tipo de lente';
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