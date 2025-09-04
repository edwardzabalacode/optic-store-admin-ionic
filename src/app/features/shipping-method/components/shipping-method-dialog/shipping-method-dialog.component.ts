import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { ShippingMethod } from '../../../../shared/models/shipping-method.interface';

@Component({
  selector: 'app-shipping-method-dialog',
  templateUrl: './shipping-method-dialog.component.html',
  styleUrls: ['./shipping-method-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule
  ]
})
export class ShippingMethodDialogComponent implements OnInit {
  @Input() shippingMethod?: ShippingMethod;
  @Input() mode: 'create' | 'edit' = 'create';
  
  form!: FormGroup;
  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private modalController: ModalController
  ) {}

  ngOnInit(): void {
    this.isEditMode = this.mode === 'edit';
    
    this.form = this.fb.group({
      name: [this.shippingMethod?.name || '', [Validators.required]],
      description: [this.shippingMethod?.description || ''],
      price: [this.shippingMethod?.price || 0, [Validators.required, Validators.min(0)]],
      estimated_delivery: [this.shippingMethod?.estimated_delivery || '', [Validators.required]],
      active: [this.shippingMethod?.active ?? true],
      min_order_total: [this.shippingMethod?.min_order_total || 0, [Validators.min(0)]],
      max_order_total: [this.shippingMethod?.max_order_total || null, [Validators.min(0)]],
      provider: [this.shippingMethod?.provider || '', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.modalController.dismiss(this.form.value, 'success');
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.modalController.dismiss(null, 'cancel');
  }
  
  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });
  }
  
  getFieldError(fieldName: string): string | null {
    const field = this.form.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (field.errors['min']) {
        return `${this.getFieldLabel(fieldName)} debe ser mayor o igual a ${field.errors['min'].min}`;
      }
    }
    return null;
  }
  
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Nombre',
      description: 'Descripción',
      price: 'Precio',
      estimated_delivery: 'Tiempo de entrega',
      provider: 'Proveedor',
      min_order_total: 'Monto mínimo',
      max_order_total: 'Monto máximo'
    };
    return labels[fieldName] || fieldName;
  }
} 