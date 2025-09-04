import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { 
  IonTabs, 
  IonTabBar, 
  IonTabButton, 
  IonIcon, 
  IonLabel,
  IonHeader,
  IonToolbar,
  IonTitle
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  glassesOutline, 
  eyeOutline, 
  resizeOutline, 
  cubeOutline, 
  optionsOutline 
} from 'ionicons/icons';

@Component({
  selector: 'app-select-lenses-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    IonHeader,
    IonToolbar,
    IonTitle
  ],
  templateUrl: './select-lenses-layout.component.html',
  styleUrl: './select-lenses-layout.component.scss'
})
export class SelectLensesLayoutComponent {
  constructor() {
    addIcons({
      glassesOutline,
      eyeOutline,
      resizeOutline,
      cubeOutline,
      optionsOutline
    });
  }
}
