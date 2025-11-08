import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl } from '@angular/forms';
import { IonInput, IonNote } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ui-input',
  standalone: true,
  imports: [CommonModule, IonInput, IonNote],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ui-input-wrapper">
      @if (label) {
        <label class="ui-input-label">{{ label }}</label>
      }
      <div class="ui-input-container">
        <ion-input
          [type]="type"
          [placeholder]="placeholder"
          [clearInput]="clearInput"
          [value]="value"
          (ionInput)="onInput($event)"
          (ionBlur)="onBlur()"
          (keydown.enter)="onEnter($event)"
          [class.ion-invalid]="hasError"
          [class.has-suffix]="suffix"
          class="ui-input-field">
        </ion-input>
        @if (suffix) {
          <span class="ui-input-suffix">{{ suffix }}</span>
        }
      </div>
      @if (errorMessage && hasError) {
        <ion-note class="ui-input-error">{{ errorMessage }}</ion-note>
      }
    </div>
  `,
  styles: [`
    .ui-input-wrapper {
      margin-bottom: 16px;
    }

    .ui-input-label {
      display: block;
      color: var(--ion-text-color-secondary);
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 8px;
      margin-left: 4px;
    }

    .ui-input-container {
      position: relative;
      display: block;
    }

    .ui-input-field {
      --background: #F9FAFB;
      --border-radius: 20px;
      --border-width: 1px;
      --border-color: var(--ion-border-color);
      --border-style: solid;
      --padding-start: 16px;
      --padding-end: 16px;
      --color: var(--ion-text-color);
      --placeholder-color: var(--ion-text-color-secondary);
      height: 48px;
      font-size: 16px;
    }

    .ui-input-field.has-suffix {
      --padding-end: 50px;
    }

    .ui-input-suffix {
      position: absolute;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--ion-text-color-secondary);
      font-size: 14px;
      font-weight: 500;
      pointer-events: none;
      z-index: 10;
    }

    .ui-input-field.ion-invalid {
      --border-color: var(--ion-color-danger);
    }

    .ui-input-error {
      color: var(--ion-color-danger);
      font-size: 12px;
      margin-top: 4px;
      display: block;
    }
  `]
})
export class UiInputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() placeholder = '';
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' = 'text';
  @Input() clearInput = false;
  @Input() errorMessage?: string;
  @Input() control?: FormControl;
  @Input() formatCurrency = false; // Nueva opción para formatear como moneda
  @Input() suffix?: string; // Sufijo para mostrar (ej: "mm", "kg", etc.)

  value = '';
  private onChange = (value: string) => {};
  private onTouched = () => {};

  get hasError(): boolean {
    if (this.control) {
      return !!(this.control.invalid && (this.control.dirty || this.control.touched));
    }
    return false;
  }

  onInput(event: any) {
    this.value = event.target.value;
    this.onChange(this.value);
  }

  onBlur() {
    this.onTouched();
    if (this.formatCurrency && this.value) {
      this.formatAsCurrency();
    }
  }

  onEnter(event: any) {
    if (this.formatCurrency && this.value) {
      this.formatAsCurrency();
    }
  }

  private formatAsCurrency() {
    // Eliminar cualquier formateo previo (comas)
    let numericValue = this.value.toString().replace(/,/g, '');

    // Convertir a número
    const num = parseFloat(numericValue);

    if (!isNaN(num)) {
      // Formatear con 2 decimales y comas para los miles
      const formatted = num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

      this.value = formatted;

      // Actualizar el valor numérico en el FormControl (sin comas)
      this.onChange(num.toString());
    }
  }

  writeValue(value: string): void {
    if (value && this.formatCurrency) {
      const num = parseFloat(value.toString().replace(/,/g, ''));
      if (!isNaN(num)) {
        this.value = num.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      } else {
        this.value = value || '';
      }
    } else {
      this.value = value || '';
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // Handle disabled state if needed
  }
}