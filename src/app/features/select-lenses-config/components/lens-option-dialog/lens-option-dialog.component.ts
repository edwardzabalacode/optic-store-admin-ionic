import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, checkmark, add } from 'ionicons/icons';
import { LensOption } from '../../../../shared/models/lens-option.interface';
import { IonicModule } from '@ionic/angular';
import { LensPackage } from '../../../../shared/models/lens-package.interface';
import { LensOptionService } from '../../services/lens-option.service';
import { UiInputComponent } from '../../../../shared/components/ui-input/ui-input.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
  selector: 'app-lens-option-dialog',
  standalone: true,
  imports: [
    IonicModule,
    ReactiveFormsModule,
    UiInputComponent,
    UiButtonComponent
  ],
  templateUrl: './lens-option-dialog.component.html',
  styleUrls: ['./lens-option-dialog.component.scss']
})
export class LensOptionDialogComponent implements OnInit {
  @Input() lensOption?: LensOption;
  
  form: FormGroup;
  isEditMode: boolean;
  lensPackages: LensPackage[] = [];

  constructor(
    private fb: FormBuilder,
    private lensOptionService: LensOptionService,
    private modalController: ModalController
  ) {
    this.isEditMode = !!this.lensOption;
    addIcons({ close, checkmark, add });
    this.form = this.fb.group({
      use_for: [this.lensOption?.use_for || '', Validators.required],
      use_for_description: [this.lensOption?.use_for_description || ''],
      title: [this.lensOption?.title || '', Validators.required],
      premium: [this.lensOption?.premium || false],
      highlight: [this.lensOption?.highlight || false],
      price: [this.lensOption?.price || '', [Validators.required, Validators.min(0)]],
      has_discount: [this.lensOption?.has_discount || false],
      discount_rate: [this.lensOption?.discount_rate || 0],
      sort: [this.lensOption?.sort || 0, [Validators.required, Validators.min(0)]],
      lens_packages: [this.lensOption?.lens_packages?.map(pkg => pkg.id) || [], Validators.required]
    });

    // Actualizar validación de discount_rate cuando cambia has_discount
    this.form.get('has_discount')?.valueChanges.subscribe(hasDiscount => {
      const discountRateControl = this.form.get('discount_rate');
      if (hasDiscount) {
        discountRateControl?.setValidators([Validators.required, Validators.min(0), Validators.max(100)]);
      } else {
        discountRateControl?.clearValidators();
      }
      discountRateControl?.updateValueAndValidity();
    });
  }

  ngOnInit(): void {
    this.isEditMode = !!this.lensOption;
    this.loadLensPackages();
  }

  loadLensPackages(): void {
    this.lensOptionService.getLensPackages().subscribe({
      next: (response) => {
        this.lensPackages = response.data;
      },
      error: (error) => {
        console.error('Error al cargar paquetes de lentes:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.modalController.dismiss(this.form.value, 'confirm');
    }
  }

  onCancel(): void {
    this.modalController.dismiss(null, 'cancel');
  }

  getFieldErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (control && control.errors && control.touched) {
      if (control.errors['required']) {
        switch (fieldName) {
          case 'use_for':
            return 'El uso es requerido';
          case 'title':
            return 'El título es requerido';
          case 'price':
            return 'El precio es requerido';
          case 'sort':
            return 'El orden es requerido';
          case 'lens_packages':
            return 'Debes seleccionar al menos un paquete de lentes';
          case 'discount_rate':
            return 'La tasa de descuento es requerida';
          default:
            return 'Este campo es requerido';
        }
      }
      if (control.errors['min']) {
        if (fieldName === 'discount_rate') {
          return 'La tasa de descuento debe estar entre 0 y 100';
        }
        return `${fieldName === 'price' ? 'El precio' : 'El orden'} debe ser mayor o igual a 0`;
      }
      if (control.errors['max']) {
        return 'La tasa de descuento debe estar entre 0 y 100';
      }
    }
    return '';
  }
} 