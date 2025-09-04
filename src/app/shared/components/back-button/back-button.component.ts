import { Component, Input } from '@angular/core';
import { Location } from '@angular/common';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-back-button',
  standalone: true,
  imports: [IonButton, IonIcon],
  template: `
    <ion-button 
      fill="clear" 
      class="back-button"
      (click)="goBack()">
      <ion-icon name="arrow-back" slot="icon-only"></ion-icon>
    </ion-button>
  `,
  styles: [`
    .back-button {
      --background: var(--ion-item-background);
      --color: var(--ion-text-color);
      --border-radius: 50%;
      --padding-start: 0;
      --padding-end: 0;
      width: 48px;
      height: 48px;
      margin: 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .back-button ion-icon {
      font-size: 20px;
    }
  `]
})
export class BackButtonComponent {
  @Input() customAction?: () => void;

  constructor(private location: Location) {
    addIcons({ arrowBack });
  }

  goBack() {
    if (this.customAction) {
      this.customAction();
    } else {
      this.location.back();
    }
  }
}