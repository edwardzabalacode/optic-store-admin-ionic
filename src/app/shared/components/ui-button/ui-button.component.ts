import { Component, Input } from '@angular/core';
import { IonButton, IonSpinner, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { logoGoogle, logoFacebook } from 'ionicons/icons';

export type ButtonVariant = 'primary' | 'social' | 'outline';
export type ButtonSize = 'small' | 'medium' | 'large';

@Component({
  selector: 'app-ui-button',
  standalone: true,
  imports: [CommonModule, IonButton, IonSpinner, IonIcon],
  template: `
    <ion-button 
      [type]="type"
      [disabled]="disabled || loading"
      [expand]="expand"
      [fill]="getFill()"
      [class]="getButtonClass()">
      
      @if (loading) {
        <ion-spinner name="crescent" slot="start"></ion-spinner>
      } @else if (icon) {
        <ion-icon [name]="icon" slot="start"></ion-icon>
      }
      
      <ng-content></ng-content>
    </ion-button>
  `,
  styles: [`
    ion-button {
      margin: 0;
    }
    
    .ui-button-primary {
      --background: var(--ion-color-primary);
      --color: var(--ion-color-primary-contrast);
      --border-radius: 20px;
      height: 48px;
      font-weight: 600;
      font-size: 16px;
      text-transform: none;
    }
    
    .ui-button-social {
      --background: var(--ion-item-background);
      --color: var(--ion-text-color);
      --border-radius: 20px;
      --border-width: 1px;
      --border-color: var(--ion-border-color);
      --border-style: solid;
      height: 48px;
      font-weight: 500;
      text-transform: none;
    }
    
    .ui-button-outline {
      --border-radius: 20px;
      --border-width: 1px;
      --border-color: var(--ion-color-primary);
      --color: var(--ion-color-primary);
      height: 48px;
      font-weight: 500;
      text-transform: none;
    }
    
    .ui-button-small { height: 36px; font-size: 14px; }
    .ui-button-large { height: 56px; font-size: 18px; }
  `]
})
export class UiButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'medium';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() expand: 'full' | 'block' | undefined = undefined;
  @Input() icon?: string;

  constructor() {
    addIcons({ logoGoogle, logoFacebook });
  }

  getFill(): 'solid' | 'outline' | 'clear' {
    return this.variant === 'outline' ? 'outline' : 'solid';
  }

  getButtonClass(): string {
    return `ui-button-${this.variant} ui-button-${this.size}`;
  }
}