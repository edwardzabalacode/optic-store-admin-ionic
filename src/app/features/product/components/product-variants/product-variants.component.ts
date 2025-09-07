import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { ColorService } from '../../../../shared/services/color.service';
import { Color } from '../../../../shared/models/color.interface';
import { environment } from '../../../../../environments/environment';
import { addIcons } from 'ionicons';
import { add, colorPaletteOutline, trashOutline, chevronForward, camera, close, cameraOutline, images } from 'ionicons/icons';

@Component({
  selector: 'app-product-variants',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule
  ],
  templateUrl: './product-variants.component.html',
  styleUrls: ['./product-variants.component.scss']
})
export class ProductVariantsComponent implements OnInit {
  @Input() variantsFormArray!: FormArray;
  colors: Color[] = [];
  isDragOver = false;

  private fb = inject(FormBuilder);
  private colorService = inject(ColorService);
  private actionSheetController = inject(ActionSheetController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);

  constructor() {
    addIcons({
      add,
      colorPaletteOutline,
      trashOutline,
      chevronForward,
      camera,
      close,
      cameraOutline,
      images
    });
  }

  ngOnInit(): void {
    this.loadColors();
  
    // Arregla variantes mal formadas
    this.variantsFormArray.controls.forEach((variantGroup: any) => {
      const images = variantGroup.get('images');
  
      if (!(images instanceof FormArray)) {
        const rawImages = images?.value || [];
        const fixedImagesArray = this.fb.array(
          rawImages.map((img: any) => this.fb.control(img))
        );
        variantGroup.setControl('images', fixedImagesArray);
      }
    });
  
    if (this.variantsFormArray.length === 0) {
      this.addDefaultVariant();
    }
  }
  

  loadColors(): void {
    this.colorService.getColors().subscribe({
      next: (response) => {
        this.colors = response.data;
      },
      error: (error) => {
        console.error('Error loading colors:', error);
      }
    });
  }

  addDefaultVariant(): void {
    const variantGroup = this.fb.group({
      colors: [[], Validators.required],
      images: this.fb.array([])
    });
    this.variantsFormArray.push(variantGroup);
  }

  addVariant(): void {
    const variantGroup = this.fb.group({
      colors: [[], Validators.required],
      images: this.fb.array([])
    });
    this.variantsFormArray.push(variantGroup);
  }

  async removeVariant(index: number): Promise<void> {
    // No permitir eliminar la última variante
    if (this.variantsFormArray.length <= 1) {
      this.showToast('Debe mantener al menos una variante', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: '¿Está seguro de eliminar esta variante?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.variantsFormArray.removeAt(index);
            this.showToast('Variante eliminada', 'success');
          }
        }
      ]
    });

    await alert.present();
  }

  async showColorPicker(variantIndex: number): Promise<void> {
    const variant = this.variantsFormArray.at(variantIndex) as FormGroup;
    const selectedColors = variant.get('colors')?.value || [];

    const inputs = this.colors.map(color => ({
      name: 'color',
      type: 'checkbox' as const,
      label: color.name,
      value: color.id,
      checked: selectedColors.includes(color.id)
    }));

    const alert = await this.alertController.create({
      header: 'Seleccionar Colores',
      inputs: inputs,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Confirmar',
          handler: (data) => {
            variant.get('colors')?.setValue(data);
          }
        }
      ]
    });

    await alert.present();
  }

  async showImageOptions(variantIndex: number): Promise<void> {
    console.log('showImageOptions called for variant:', variantIndex);
    try {
      const actionSheet = await this.actionSheetController.create({
        header: 'Agregar Imagen',
        buttons: [
          {
            text: 'Tomar Foto',
            icon: 'camera',
            handler: () => {
              console.log('Camera option selected');
              this.capturePhoto(variantIndex);
              return true;
            }
          },
          {
            text: 'Seleccionar de Galería',
            icon: 'images',
            handler: () => {
              console.log('Gallery option selected');
              this.selectFromGallery(variantIndex);
              return true;
            }
          },
          {
            text: 'Cancelar',
            role: 'cancel'
          }
        ]
      });

      await actionSheet.present();
      console.log('ActionSheet presented successfully');
    } catch (error) {
      console.error('Error showing image options:', error);
      this.showToast('Error al mostrar opciones de imagen', 'danger');
    }
  }

  private capturePhoto(variantIndex: number): void {
    // TODO: Implementar captura de foto con Capacitor Camera
    this.showToast('Función de cámara pendiente de implementar', 'warning');
  }

  private selectFromGallery(variantIndex: number): void {
    console.log('selectFromGallery called for variant:', variantIndex);
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = 'image/*';
      input.onchange = (event) => {
        console.log('File input changed, files selected:', (event.target as HTMLInputElement).files?.length);
        this.onFileSelected(event, variantIndex);
      };
      input.click();
      console.log('File input dialog opened');
    } catch (error) {
      console.error('Error opening file selector:', error);
      this.showToast('Error al abrir selector de archivos', 'danger');
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent, variantIndex: number): void {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = Array.from(event.dataTransfer?.files || []);
    if (files.length > 0) {
      const variant = this.variants.at(variantIndex);
      if (!variant) return;
      
      const imagesArray = variant.get('images') as FormArray;
      if (!imagesArray) {
        console.error('Images array is not initialized');
        return;
      }

      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e: ProgressEvent<FileReader>) => {
            if (e.target?.result) {
              const imageData = {
                previewUrl: e.target.result as string,
                file,
                name: file.name,
                isLocal: true
              };
              imagesArray.push(this.fb.control(imageData));
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
  }

  onFileSelected(event: Event, variantIndex: number): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
  
    const variant = this.variantsFormArray.at(variantIndex) as FormGroup;
    if (!variant) return;
  
    const imagesControl = variant.get('images');
    if (!(imagesControl instanceof FormArray)) {
      console.error('images is not a FormArray');
      return;
    }
  
    Array.from(input.files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          if (e.target?.result) {
            const imageData = {
              previewUrl: e.target.result as string,
              file,
              name: file.name,
              isLocal: true
            };
            console.log('imageData', imageData);
            imagesControl.push(this.fb.control(imageData));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  
    input.value = '';
  }
  

  removeImage(imageIndex: number, variantIndex: number): void {
    const variant = this.variantsFormArray.at(variantIndex) as FormGroup;
    const imagesArray = variant.get('images') as FormArray;
    console.log(imagesArray.value);
    imagesArray.removeAt(imageIndex);
  }

  getImagePreview(image: any): string {
    if (image.previewUrl) {
      return image.previewUrl;
    } else {
      return `${environment.IMAGE_URL}${image.url}` || '';
    }
  }

  get variants(): FormGroup[] {
    return this.variantsFormArray.controls as FormGroup[];
  }

  onColorsChange(value: Color[], variant: FormGroup) {
    variant.get('colors')?.setValue(value);
  }

  getImageForColor(variant: FormGroup, color: Color): string | null {
    const imagesControl = variant.get('images') as FormArray;
    const imageIndex = imagesControl.controls.findIndex(control => control.value === color.hex);
    return imageIndex !== -1 ? imagesControl.at(imageIndex).value : null;
  }

  onImageSelected(event: Event, variant: FormGroup, color: Color): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    const variantIndex = this.variants.indexOf(variant);
    if (variantIndex === -1) return;

    const imagesArray = variant.get('images') as FormArray;
    if (!imagesArray) {
      console.error('Images array is not initialized');
      return;
    }

    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          if (e.target?.result) {
            const imageData = {
              previewUrl: e.target.result as string,
              file,
              name: file.name,
              isLocal: true,
              colorId: color.id
            };
            imagesArray.push(this.fb.control(imageData));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  getSelectedColorNames(variant: FormGroup): string {
    const selectedColorIds = variant.get('colors')?.value || [];
    const selectedColors = this.colors.filter(color => selectedColorIds.includes(color.id));
    return selectedColors.map(color => color.name).join(', ') || 'Ningún color seleccionado';
  }

  getColorHex(colorId: number): string {
    const color = this.colors.find(c => c.id === colorId);
    return color?.hex || '#CCCCCC';
  }
} 