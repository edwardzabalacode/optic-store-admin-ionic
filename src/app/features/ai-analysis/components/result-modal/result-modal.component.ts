import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, download, share, checkmark } from 'ionicons/icons';

@Component({
  selector: 'app-result-modal',
  imports: [
    CommonModule,
    IonicModule
  ],
  templateUrl: './result-modal.component.html',
  styleUrl: './result-modal.component.scss'
})
export class ResultModalComponent {
  @Input() processedImageUrl: string = '';
  @Input() originalImageUrl: string = '';

  constructor(
    private modalController: ModalController,
    private toastController: ToastController
  ) {
    addIcons({ close, download, share, checkmark });
  }

  dismiss() {
    this.modalController.dismiss();
  }

  async downloadImage() {
    if (!this.processedImageUrl) return;
    
    try {
      const link = document.createElement('a');
      link.href = this.processedImageUrl;
      link.download = `modelo-virtual-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      await this.showToast('Imagen descargada exitosamente', 'success');
    } catch (error) {
      console.error('Error downloading image:', error);
      await this.showToast('Error al descargar la imagen', 'danger');
    }
  }

  async shareImage() {
    if (!this.processedImageUrl) return;

    try {
      // Check if Web Share API is supported
      if (navigator.share && navigator.canShare) {
        // Convert base64 to blob for sharing
        const response = await fetch(this.processedImageUrl);
        const blob = await response.blob();
        const file = new File([blob], `modelo-virtual-${Date.now()}.png`, { type: 'image/png' });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Modelo Virtual - Resultado IA',
            text: 'Mira cómo se ven estos lentes usando IA!',
            files: [file]
          });
        } else {
          // Fallback to sharing without files
          await navigator.share({
            title: 'Modelo Virtual - Resultado IA',
            text: 'Mira cómo se ven estos lentes usando IA!',
            url: window.location.href
          });
        }
      } else {
        // Fallback for browsers without Web Share API
        await this.copyToClipboard();
      }
    } catch (error) {
      console.error('Error sharing:', error);
      await this.copyToClipboard();
    }
  }

  private async copyToClipboard() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      await this.showToast('Enlace copiado al portapapeles', 'success');
    } catch (error) {
      await this.showToast('No se pudo compartir la imagen', 'warning');
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}