import { Component, OnInit, inject } from '@angular/core';
import { LensOption } from '../../../../shared/models/lens-option.interface';
import { LensOptionService } from '../../services/lens-option.service';
import { LensOptionDialogComponent } from '../../components/lens-option-dialog/lens-option-dialog.component';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonAvatar,
  IonSkeletonText,
  IonText,
  IonReorderGroup,
  IonReorder,
  ModalController,
  AlertController,
  ToastController,
  ActionSheetController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  add, 
  pencilOutline, 
  trashOutline, 
  refreshOutline, 
  searchOutline,
  ellipsisVerticalOutline,
  ellipsisVertical,
  checkmarkCircleOutline,
  closeCircleOutline,
  starOutline,
  star,
  pricetagOutline,
  optionsOutline,
  cashOutline,
  list,
  reorderThree
} from 'ionicons/icons';

@Component({
  selector: 'app-lens-option',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CurrencyPipe,
    IonContent,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonSearchbar,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonAvatar,
    IonSkeletonText,
    IonText,
    IonReorderGroup,
    IonReorder
  ],
  templateUrl: './lens-option.component.html',
  styleUrls: ['./lens-option.component.scss']
})
export class LensOptionComponent implements OnInit {
  lensOptions: LensOption[] = [];
  filteredLensOptions: LensOption[] = [];
  loading = true;
  searchTerm = '';
  reorderEnabled = false;
  
  private modalController = inject(ModalController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);

  constructor(
    private lensOptionService: LensOptionService
  ) { 
    addIcons({
      add,
      pencilOutline,
      trashOutline,
      refreshOutline,
      searchOutline,
      ellipsisVerticalOutline,
      ellipsisVertical,
      checkmarkCircleOutline,
      closeCircleOutline,
      starOutline,
      star,
      pricetagOutline,
      optionsOutline,
      cashOutline,
      list,
      reorderThree
    });
  }

  ngOnInit(): void {
    this.loadLensOptions();
  }

  loadLensOptions(): void {
    this.loading = true;
    this.lensOptionService.getLensOptions().subscribe({
      next: (response: ApiResponse<LensOption>) => {
        this.lensOptions = response.data;
        this.filteredLensOptions = [...this.lensOptions];
        this.loading = false;
      },
      error: async (error) => {
        console.error('Error loading lens options:', error);
        this.loading = false;
        const toast = await this.toastController.create({
          message: 'Error al cargar las opciones de lentes',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async openModal(lensOption?: LensOption): Promise<void> {
    const modal = await this.modalController.create({
      component: LensOptionDialogComponent,
      componentProps: { lensOption },
      presentingElement: undefined
    });

    modal.onDidDismiss().then(async (result) => {
      if (result.data) {
        if (lensOption) {
          await this.updateLensOption(lensOption.documentId, result.data);
        } else {
          await this.createLensOption(result.data);
        }
      }
    });

    return await modal.present();
  }

  private async createLensOption(lensOptionData: any): Promise<void> {
    this.lensOptionService.createLensOption(lensOptionData).subscribe({
      next: async () => {
        this.loadLensOptions();
        const toast = await this.toastController.create({
          message: 'Opción de lente creada exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error creating lens option:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear la opción de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  private async updateLensOption(documentId: string, lensOptionData: any): Promise<void> {
    this.lensOptionService.updateLensOption(documentId, lensOptionData).subscribe({
      next: async () => {
        this.loadLensOptions();
        const toast = await this.toastController.create({
          message: 'Opción de lente actualizada exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error updating lens option:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar la opción de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async deleteLensOption(lensOption: LensOption): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar la opción "${lensOption.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.lensOptionService.deleteLensOption(lensOption.documentId).subscribe({
              next: async () => {
                this.loadLensOptions();
                const toast = await this.toastController.create({
                  message: 'Opción de lente eliminada exitosamente',
                  duration: 2000,
                  color: 'success',
                  position: 'bottom'
                });
                await toast.present();
              },
              error: async (error) => {
                console.error('Error deleting lens option:', error);
                const toast = await this.toastController.create({
                  message: 'Error al eliminar la opción de lente',
                  duration: 3000,
                  color: 'danger',
                  position: 'bottom'
                });
                await toast.present();
              }
            });
          }
        }
      ]
    });

    await alert.present();
  }

  async showActions(lensOption: LensOption): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: lensOption.title,
      buttons: [
        {
          text: 'Editar',
          icon: 'pencil-outline',
          handler: () => {
            this.openModal(lensOption);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteLensOption(lensOption);
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  onSearchInput(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    this.searchTerm = searchTerm;

    if (!searchTerm) {
      this.filteredLensOptions = [...this.lensOptions];
      return;
    }

    this.filteredLensOptions = this.lensOptions.filter(lensOption =>
      lensOption.title.toLowerCase().includes(searchTerm) ||
      lensOption.use_for?.toLowerCase().includes(searchTerm)
    );
  }

  async handleRefresh(event: any): Promise<void> {
    await this.loadLensOptions();
    event.target.complete();
  }

  toggleReorder(): void {
    this.reorderEnabled = !this.reorderEnabled;
  }

  handleReorder(event: any): void {
    // Get the current items in display order
    const itemToMove = this.filteredLensOptions[event.detail.from];
    
    // Remove item from old position and insert at new position
    this.filteredLensOptions.splice(event.detail.from, 1);
    this.filteredLensOptions.splice(event.detail.to, 0, itemToMove);
    
    // Update sort values based on new positions
    this.filteredLensOptions.forEach((item, index) => {
      item.sort = index + 1;
    });

    // Update the main array as well
    this.lensOptions = [...this.filteredLensOptions];
    
    // Call API to update order in backend
    this.updateLensOptionsOrder();
    
    // Complete the reorder
    event.detail.complete();
  }

  private updateLensOptionsOrder(): void {
    // Create array of items with updated sort values - use documentId for options
    const updatePromises = this.filteredLensOptions.map(lensOption => 
      this.lensOptionService.updateLensOption(lensOption.documentId, { sort: lensOption.sort })
    );

    // Execute all updates
    Promise.all(updatePromises).then(() => {
      console.log('Order updated successfully');
    }).catch((error) => {
      console.error('Error updating order:', error);
      // Optionally show error toast
      this.toastController.create({
        message: 'Error al actualizar el orden',
        duration: 3000,
        color: 'danger',
        position: 'bottom'
      }).then(toast => toast.present());
    });
  }
}
