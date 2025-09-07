import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController, LoadingController, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, add, chevronForward, checkmark, camera, image, sparkles } from 'ionicons/icons';
import { GeminiService } from '../../../../shared/services/gemini.service';
import { ResultModalComponent } from '../result-modal/result-modal.component';

@Component({
  selector: 'app-virtual-model-modal',
  imports: [
    CommonModule,
    IonicModule
  ],
  templateUrl: './virtual-model-modal.component.html',
  styleUrl: './virtual-model-modal.component.scss'
})
export class VirtualModelModalComponent {
  selectedSize: string = 'portrait';
  showSizeOptions: boolean = false;
  selectedImage: File | null = null;
  selectedImageUrl: string | null = null;
  isProcessing: boolean = false;
  processedImageUrl: string | null = null;

  constructor(
    private modalController: ModalController,
    private geminiService: GeminiService,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    addIcons({ close, add, chevronForward, checkmark, camera, image, sparkles });
  }

  dismiss() {
    this.modalController.dismiss();
  }

  async addPhoto() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.selectedImage = file;
        // Create preview URL
        const reader = new FileReader();
        reader.onload = () => {
          this.selectedImageUrl = reader.result as string;
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }

  selectSize(size: string) {
    this.selectedSize = size;
  }

  toggleSizeOptions() {
    this.showSizeOptions = !this.showSizeOptions;
  }

  async processWithAI() {
    if (!this.selectedImage) {
      await this.showToast('Por favor selecciona una imagen primero', 'warning');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Procesando imagen con IA...',
      duration: 30000
    });
    await loading.present();

    try {
      this.isProcessing = true;
      
      // Load the model image from assets
      const modelImageFile = await this.loadAssetAsFile('/assets/6156ce90-cf96-4f41-b38e-2ec048d2ae71.png');
      
      // Prepare images array with user image and model image
      const images = [this.selectedImage, modelImageFile];
      
      // Call Gemini service with the prompt
      const prompt = "Create a professional e-commerce fashion photo. Take the glasses from the first image and let the woman from the second image wear them. Generate a realistic headshot of the woman wearing the glasses, with the lighting and shadows adjusted to match her face and natural environment. Ensure the glasses fit naturally on her face with proper proportions and realistic reflections.";
      
      console.log('Sending request to Gemini with:', {
        prompt,
        imagesCount: images.length,
        modelImage: 'model.png from assets'
      });
      
      this.geminiService.analyzeImages(prompt, images).subscribe({
        next: async (response) => {
          console.log('Gemini streaming response:', response);
          
          // Process streaming response array to find the image
          let imageFound = false;
          
          if (Array.isArray(response)) {
            // Find the response chunk that contains inlineData with image
            for (const chunk of response) {
              if (chunk.candidates && chunk.candidates[0]?.content?.parts) {
                const parts = chunk.candidates[0].content.parts;
                const imagePart = parts.find(part => part.inlineData);
                
                if (imagePart?.inlineData?.data) {
                  // Convert base64 data to image URL
                  const mimeType = imagePart.inlineData.mimeType || 'image/png';
                  const base64Image = `data:${mimeType};base64,${imagePart.inlineData.data}`;
                  
                  // Open result modal
                  await this.openResultModal(base64Image);
                  imageFound = true;
                  console.log('Image found and processed!', { mimeType, dataLength: imagePart.inlineData.data.length });
                  break;
                }
              }
            }
          }
          
          if (!imageFound) {
            console.log('No image found in response');
            this.showToast('No se encontró imagen en la respuesta', 'warning');
          }
          
          loading.dismiss();
          this.isProcessing = false;
        },
        error: (error) => {
          console.error('Error processing image:', error);
          this.showToast('Error al procesar la imagen', 'danger');
          loading.dismiss();
          this.isProcessing = false;
        }
      });
      
    } catch (error) {
      console.error('Error:', error);
      await this.showToast('Error al procesar la imagen', 'danger');
      loading.dismiss();
      this.isProcessing = false;
    }
  }

  private async loadAssetAsFile(assetPath: string): Promise<File> {
    try {
      const response = await fetch(assetPath);
      const blob = await response.blob();
      return new File([blob], 'model.png', { type: blob.type });
    } catch (error) {
      console.error('Error loading asset:', error);
      throw new Error('Failed to load model image');
    }
  }

  async openResultModal(processedImageUrl: string) {
    // Close the current modal first
    await this.modalController.dismiss();
    
    // Open result modal
    const modal = await this.modalController.create({
      component: ResultModalComponent,
      componentProps: {
        processedImageUrl: processedImageUrl,
        originalImageUrl: this.selectedImageUrl
      }
    });
    
    await modal.present();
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