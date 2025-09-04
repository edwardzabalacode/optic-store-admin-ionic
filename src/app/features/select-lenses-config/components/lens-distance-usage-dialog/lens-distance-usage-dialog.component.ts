import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { LensDistanceUsage } from '../../../../shared/models/lens-distance-usage.interface';
import { LensDistanceUsageService } from '../../services/lens-distance-usage.service';
import { LensUsageService } from '../../services/lens-usage.service';
import { LensUsage } from '../../../../shared/models/lens-usage.interface';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-lens-distance-usage-dialog',
  templateUrl: './lens-distance-usage-dialog.component.html',
  styleUrls: ['./lens-distance-usage-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule
  ]
})
export class LensDistanceUsageDialogComponent implements OnInit {
  @Input() lensDistanceUsage?: LensDistanceUsage;
  
  form!: FormGroup;
  isEditMode: boolean;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isUploading = false;
  uploadProgress = 0;
  apiUrl = environment.API_URL;
  imageUrl = environment.IMAGE_URL;
  lensUsages: LensUsage[] = [];

  constructor(
    private fb: FormBuilder,
    private lensDistanceUsageService: LensDistanceUsageService,
    private lensUsageService: LensUsageService,
    private modalController: ModalController
  ) {
    this.isEditMode = !!this.lensDistanceUsage;
  }

  ngOnInit(): void {
    this.isEditMode = !!this.lensDistanceUsage;
    if (this.isEditMode && this.lensDistanceUsage?.image?.url) {
      this.imagePreview = `${this.imageUrl}${this.lensDistanceUsage.image.url}`;
    }
    
    this.loadLensUsages();
    this.form = this.fb.group({
      label: [this.lensDistanceUsage?.label || '', [Validators.required]],
      description: [this.lensDistanceUsage?.description || ''],
      distance: [this.lensDistanceUsage?.distance || ''],
      image: [this.lensDistanceUsage?.image || null],
      lens_usages: [this.lensDistanceUsage?.lens_usages?.map(lu => lu.id) || [], [Validators.required]]
    });
  }

  loadLensUsages(): void {
    this.lensUsageService.getLensUsages().subscribe({
      next: (response) => {
        this.lensUsages = response.data;
      },
      error: (error) => {
        console.error('Error al cargar usos de lentes:', error);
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
        let imageData = this.form.get('image')?.value;

        if (this.selectedFile) {
          const uploadResponse = await this.lensDistanceUsageService.uploadImage(this.selectedFile).toPromise();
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
} 