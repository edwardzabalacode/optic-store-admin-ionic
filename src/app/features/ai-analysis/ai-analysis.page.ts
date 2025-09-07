import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { sparkles, person, colorPalette, camera, documentText } from 'ionicons/icons';
import { VirtualModelModalComponent } from './components/virtual-model-modal/virtual-model-modal.component';

@Component({
  selector: 'app-ai-analysis',
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  templateUrl: './ai-analysis.page.html',
  styleUrl: './ai-analysis.page.scss'
})
export class AiAnalysisPage implements OnInit {

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private modalController: ModalController
  ) {
    addIcons({ sparkles, person, colorPalette, camera, documentText });
  }

  ngOnInit() {}

  async openTool(toolType: string): Promise<void> {
    switch(toolType) {
      case 'product-enhancer':
        this.showToolInfo('Embellecedor de Producto', 'Mejora la calidad visual de tus productos con IA');
        break;
      case 'virtual-model':
        await this.openVirtualModelModal();
        break;
      case 'product-staging':
        this.showToolInfo('Puesta en Escena', 'Genera escenarios profesionales para tus productos');
        break;
      case 'product-description':
        this.showToolInfo('Descripción de Producto', 'Analiza y describe productos automáticamente');
        break;
    }
  }

  async openVirtualModelModal(): Promise<void> {
    const modal = await this.modalController.create({
      component: VirtualModelModalComponent,
      presentingElement: await this.modalController.getTop()
    });

    await modal.present();
  }

  async showToolInfo(title: string, description: string): Promise<void> {
    const alert = await this.alertController.create({
      header: title,
      message: `${description}\n\n¡Próximamente disponible!`,
      buttons: ['OK']
    });
    await alert.present();
  }


  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}