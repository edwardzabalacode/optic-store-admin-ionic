import { Component, OnInit, inject } from '@angular/core';
import { LensUsage } from '../../../../shared/models/lens-usage.interface';
import { LensUsageService } from '../../services/lens-usage.service';
import { LensUsageDialogComponent } from '../../components/lens-usage-dialog/lens-usage-dialog.component';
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
  eyeOutline,
  cashOutline,
  star,
  list,
  reorderThree
} from 'ionicons/icons';

@Component({
  selector: 'app-lens-usage',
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
  templateUrl: './lens-usage.component.html',
  styleUrls: ['./lens-usage.component.scss']
})
export class LensUsageComponent implements OnInit {
  lensUsages: LensUsage[] = [];
  filteredLensUsages: LensUsage[] = [];
  loading = true;
  searchTerm = '';
  reorderEnabled = false;
  
  private modalController = inject(ModalController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);

  constructor(
    private lensUsageService: LensUsageService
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
      eyeOutline,
      cashOutline,
      star,
      list,
      reorderThree
    });
  }

  ngOnInit(): void {
    this.loadLensUsages();
  }

  loadLensUsages(): void {
    this.loading = true;
    this.lensUsageService.getLensUsages().subscribe({
      next: (response: ApiResponse<LensUsage>) => {
        this.lensUsages = response.data;
        this.filteredLensUsages = [...this.lensUsages];
        this.loading = false;
      },
      error: async (error) => {
        console.error('Error loading lens usages:', error);
        this.loading = false;
        const toast = await this.toastController.create({
          message: 'Error al cargar los usos de lentes',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async openModal(lensUsage?: LensUsage): Promise<void> {
    const modal = await this.modalController.create({
      component: LensUsageDialogComponent,
      componentProps: { lensUsage },
      presentingElement: undefined
    });

    modal.onDidDismiss().then(async (result) => {
      if (result.data) {
        if (lensUsage) {
          await this.updateLensUsage(lensUsage.id, result.data);
        } else {
          await this.createLensUsage(result.data);
        }
      }
    });

    return await modal.present();
  }

  private async createLensUsage(lensUsageData: any): Promise<void> {
    this.lensUsageService.createLensUsage(lensUsageData).subscribe({
      next: async () => {
        this.loadLensUsages();
        const toast = await this.toastController.create({
          message: 'Uso de lente creado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error creating lens usage:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear el uso de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  private async updateLensUsage(id: number, lensUsageData: any): Promise<void> {
    this.lensUsageService.updateLensUsage(id, lensUsageData).subscribe({
      next: async () => {
        this.loadLensUsages();
        const toast = await this.toastController.create({
          message: 'Uso de lente actualizado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error updating lens usage:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar el uso de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async deleteLensUsage(lensUsage: LensUsage): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar el uso "${lensUsage.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.lensUsageService.deleteLensUsage(lensUsage.id).subscribe({
              next: async () => {
                this.loadLensUsages();
                const toast = await this.toastController.create({
                  message: 'Uso de lente eliminado exitosamente',
                  duration: 2000,
                  color: 'success',
                  position: 'bottom'
                });
                await toast.present();
              },
              error: async (error) => {
                console.error('Error deleting lens usage:', error);
                const toast = await this.toastController.create({
                  message: 'Error al eliminar el uso de lente',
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

  async showActions(lensUsage: LensUsage): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: lensUsage.title,
      buttons: [
        {
          text: 'Editar',
          icon: 'pencil-outline',
          handler: () => {
            this.openModal(lensUsage);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteLensUsage(lensUsage);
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
      this.filteredLensUsages = [...this.lensUsages];
      return;
    }

    this.filteredLensUsages = this.lensUsages.filter(lensUsage =>
      lensUsage.title.toLowerCase().includes(searchTerm) ||
      lensUsage.description?.toLowerCase().includes(searchTerm)
    );
  }

  async handleRefresh(event: any): Promise<void> {
    await this.loadLensUsages();
    event.target.complete();
  }

  toggleReorder(): void {
    this.reorderEnabled = !this.reorderEnabled;
  }

  handleReorder(event: any): void {
    // Get the current items in display order
    const itemToMove = this.filteredLensUsages[event.detail.from];
    
    // Remove item from old position and insert at new position
    this.filteredLensUsages.splice(event.detail.from, 1);
    this.filteredLensUsages.splice(event.detail.to, 0, itemToMove);
    
    // Update sort values based on new positions
    this.filteredLensUsages.forEach((item, index) => {
      item.sort = index + 1;
    });

    // Update the main array as well
    this.lensUsages = [...this.filteredLensUsages];
    
    // Call API to update order in backend
    this.updateLensUsagesOrder();
    
    // Complete the reorder
    event.detail.complete();
  }

  private updateLensUsagesOrder(): void {
    // Create array of items with updated sort values
    const updatePromises = this.filteredLensUsages.map(lensUsage => 
      this.lensUsageService.updateLensUsage(lensUsage.id, { sort: lensUsage.sort })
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
