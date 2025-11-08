import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Forzar el modo iOS en todos los dispositivos
    document.documentElement.classList.add('ios');
    document.documentElement.classList.remove('md');
  }
}
