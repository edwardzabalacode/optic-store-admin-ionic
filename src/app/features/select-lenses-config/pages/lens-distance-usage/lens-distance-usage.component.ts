import { Component, OnInit, inject } from '@angular/core';
import { LensDistanceUsage } from '../../../../shared/models/lens-distance-usage.interface';
import { LensDistanceUsageService } from '../../services/lens-distance-usage.service';
import { LensDistanceUsageDialogComponent } from '../../components/lens-distance-usage-dialog/lens-distance-usage-dialog.component';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { CommonModule } from '@angular/common';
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
  resizeOutline,
  cashOutline,
  star,
  list,
  reorderThree
} from 'ionicons/icons';

@Component({
  selector: 'app-lens-distance-usage',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
  templateUrl: './lens-distance-usage.component.html',
  styleUrls: ['./lens-distance-usage.component.scss']
})
export class LensDistanceUsageComponent implements OnInit {
  lensDistanceUsages: LensDistanceUsage[] = [];
  filteredLensDistanceUsages: LensDistanceUsage[] = [];
  loading = true;
  searchTerm = '';
  reorderEnabled = false;
  
  private modalController = inject(ModalController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);

  constructor(
    private lensDistanceUsageService: LensDistanceUsageService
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
      resizeOutline,
      cashOutline,
      star,
      list,
      reorderThree
    });
  }

  ngOnInit(): void {
    this.loadLensDistanceUsages();
  }

  loadLensDistanceUsages(): void {
    this.loading = true;
    this.lensDistanceUsageService.getLensDistanceUsages().subscribe({
      next: (response: ApiResponse<LensDistanceUsage>) => {
        this.lensDistanceUsages = response.data;
        this.filteredLensDistanceUsages = [...this.lensDistanceUsages];
        this.loading = false;
      },
      error: async (error) => {
        console.error('Error loading lens distance usages:', error);
        this.loading = false;
        const toast = await this.toastController.create({
          message: 'Error al cargar las distancias de lentes',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async openModal(lensDistanceUsage?: LensDistanceUsage): Promise<void> {
    const modal = await this.modalController.create({
      component: LensDistanceUsageDialogComponent,
      componentProps: { lensDistanceUsage },
      presentingElement: undefined
    });

    modal.onDidDismiss().then(async (result) => {
      if (result.data) {
        if (lensDistanceUsage) {
          await this.updateLensDistanceUsage(lensDistanceUsage.id, result.data);
        } else {
          await this.createLensDistanceUsage(result.data);
        }
      }
    });

    return await modal.present();
  }

  private async createLensDistanceUsage(lensDistanceUsageData: any): Promise<void> {
    this.lensDistanceUsageService.createLensDistanceUsage(lensDistanceUsageData).subscribe({
      next: async () => {
        this.loadLensDistanceUsages();
        const toast = await this.toastController.create({
          message: 'Distancia de lente creada exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error creating lens distance usage:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear la distancia de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  private async updateLensDistanceUsage(id: number, lensDistanceUsageData: any): Promise<void> {
    this.lensDistanceUsageService.updateLensDistanceUsage(id, lensDistanceUsageData).subscribe({
      next: async () => {
        this.loadLensDistanceUsages();
        const toast = await this.toastController.create({
          message: 'Distancia de lente actualizada exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error updating lens distance usage:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar la distancia de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async deleteLensDistanceUsage(lensDistanceUsage: LensDistanceUsage): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar la distancia "${lensDistanceUsage.label}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.lensDistanceUsageService.deleteLensDistanceUsage(lensDistanceUsage.id).subscribe({
              next: async () => {
                this.loadLensDistanceUsages();
                const toast = await this.toastController.create({
                  message: 'Distancia de lente eliminada exitosamente',
                  duration: 2000,
                  color: 'success',
                  position: 'bottom'
                });
                await toast.present();
              },
              error: async (error) => {
                console.error('Error deleting lens distance usage:', error);
                const toast = await this.toastController.create({
                  message: 'Error al eliminar la distancia de lente',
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

  async showActions(lensDistanceUsage: LensDistanceUsage): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: lensDistanceUsage.label,
      buttons: [
        {
          text: 'Editar',
          icon: 'pencil-outline',
          handler: () => {
            this.openModal(lensDistanceUsage);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteLensDistanceUsage(lensDistanceUsage);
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
      this.filteredLensDistanceUsages = [...this.lensDistanceUsages];
      return;
    }

    this.filteredLensDistanceUsages = this.lensDistanceUsages.filter(lensDistanceUsage =>
      lensDistanceUsage.label.toLowerCase().includes(searchTerm) ||
      lensDistanceUsage.description?.toLowerCase().includes(searchTerm)
    );
  }

  async handleRefresh(event: any): Promise<void> {
    await this.loadLensDistanceUsages();
    event.target.complete();
  }

  toggleReorder(): void {
    this.reorderEnabled = !this.reorderEnabled;
  }

  handleReorder(event: any): void {
    // Get the current items in display order
    const itemToMove = this.filteredLensDistanceUsages[event.detail.from];
    
    // Remove item from old position and insert at new position
    this.filteredLensDistanceUsages.splice(event.detail.from, 1);
    this.filteredLensDistanceUsages.splice(event.detail.to, 0, itemToMove);
    
    // Update sort values based on new positions
    this.filteredLensDistanceUsages.forEach((item, index) => {
      item.sort = index + 1;
    });

    // Update the main array as well
    this.lensDistanceUsages = [...this.filteredLensDistanceUsages];
    
    // Call API to update order in backend
    this.updateLensDistanceUsagesOrder();
    
    // Complete the reorder
    event.detail.complete();
  }

  private updateLensDistanceUsagesOrder(): void {
    // Create array of items with updated sort values
    const updatePromises = this.filteredLensDistanceUsages.map(lensDistanceUsage => 
      this.lensDistanceUsageService.updateLensDistanceUsage(lensDistanceUsage.id, { sort: lensDistanceUsage.sort })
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