import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonSegment, IonSegmentButton, IonLabel } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

export interface SegmentOption {
  value: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-ui-segment',
  standalone: true,
  imports: [CommonModule, IonSegment, IonSegmentButton, IonLabel],
  template: `
    <ion-segment 
      [value]="value"
      (ionChange)="onSegmentChange($event)"
      [scrollable]="scrollable"
      class="ui-segment">
      @for (option of options; track option.value) {
        <ion-segment-button 
          [value]="option.value" 
          [disabled]="option.disabled"
          class="ui-segment-button">
          <ion-label class="ui-segment-label">{{ option.label }}</ion-label>
        </ion-segment-button>
      }
    </ion-segment>
  `,
  styles: [`
    .ui-segment {
      background: var(--ion-item-background);
      border-radius: 20px;
      padding: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      --indicator-color: var(--ion-color-primary);
      --indicator-border-radius: 16px;
      --background: transparent;
    }
    
    .ui-segment-button {
      --background: transparent;
      --background-checked: var(--ion-color-primary);
      --color: var(--ion-text-color-secondary);
      --color-checked: var(--ion-color-primary-contrast);
      --border-radius: 16px;
      --indicator-transform: none;
      margin: 2px;
      min-height: 40px;
      transition: all 0.3s ease;
    }
    
    .ui-segment-button:not(.segment-button-disabled):not(.segment-button-checked):hover {
      --background: rgba(var(--ion-color-primary-rgb), 0.1);
    }
    
    .ui-segment-label {
      font-size: 14px;
      font-weight: 500;
    }
    
    .ui-segment-button.segment-button-checked .ui-segment-label {
      font-weight: 600;
    }
  `]
})
export class UiSegmentComponent {
  @Input() options: SegmentOption[] = [];
  @Input() value: string = '';
  @Input() scrollable = false;
  @Output() segmentChange = new EventEmitter<string>();

  onSegmentChange(event: any) {
    const newValue = event.detail.value;
    this.segmentChange.emit(newValue);
  }
}