import { Component, OnInit, inject } from '@angular/core';
import { LensType } from '../../../../shared/models/lens-type.interface';
import { LensTypeService } from '../../services/lens-type.service';
import { LensTypeDialogComponent } from '../../components/lens-type-dialog/lens-type-dialog.component';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../../environments/environment';
import {
  IonContent,
  IonHeader,
  IonToolbar,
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
  glassesOutline,
  cashOutline,
  star,
  list,
  reorderThree
} from 'ionicons/icons';

@Component({
  selector: 'app-lens-type',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CurrencyPipe,
    IonContent,
    IonHeader,
    IonToolbar,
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
  templateUrl: './lens-type.component.html',
  styleUrls: ['./lens-type.component.scss']
})
export class LensTypeComponent implements OnInit {
  lensTypes: LensType[] = [];
  filteredLensTypes: LensType[] = [];
  loading = true;
  searchTerm = '';
  reorderEnabled = false;
  imageUrl = environment.IMAGE_URL;
  
  private modalController = inject(ModalController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);

  constructor(
    private lensTypeService: LensTypeService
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
      glassesOutline,
      cashOutline,
      star,
      list,
      reorderThree
    });
  }

  ngOnInit(): void {
    this.loadLensTypes();
  }

  loadLensTypes(): void {
    this.loading = true;
    this.lensTypeService.getLensTypes().subscribe({
      next: (response: ApiResponse<LensType>) => {
        this.lensTypes = response.data;
        this.filteredLensTypes = [...this.lensTypes];
        console.log('Lens types loaded:', this.lensTypes);
        console.log('First item image structure:', this.lensTypes[0]?.image);
        this.loading = false;
      },
      error: async (error) => {
        console.error('Error loading lens types:', error);
        this.loading = false;
        const toast = await this.toastController.create({
          message: 'Error al cargar los tipos de lentes',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async openModal(lensType?: LensType): Promise<void> {
    const modal = await this.modalController.create({
      component: LensTypeDialogComponent,
      componentProps: { lensType },
      presentingElement: undefined
    });

    modal.onDidDismiss().then(async (result) => {
      if (result.data) {
        if (lensType) {
          await this.updateLensType(lensType.documentId, result.data);
        } else {
          await this.createLensType(result.data);
        }
      }
    });

    return await modal.present();
  }

  private async createLensType(lensTypeData: any): Promise<void> {
    this.lensTypeService.createLensType(lensTypeData).subscribe({
      next: async () => {
        this.loadLensTypes();
        const toast = await this.toastController.create({
          message: 'Tipo de lente creado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error creating lens type:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear el tipo de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  private async updateLensType(id: string, lensTypeData: any): Promise<void> {
    this.lensTypeService.updateLensType(id, lensTypeData).subscribe({
      next: async () => {
        this.loadLensTypes();
        const toast = await this.toastController.create({
          message: 'Tipo de lente actualizado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error updating lens type:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar el tipo de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async deleteLensType(lensType: LensType): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar el tipo "${lensType.name}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.lensTypeService.deleteLensType(lensType.documentId).subscribe({
              next: async () => {
                this.loadLensTypes();
                const toast = await this.toastController.create({
                  message: 'Tipo de lente eliminado exitosamente',
                  duration: 2000,
                  color: 'success',
                  position: 'bottom'
                });
                await toast.present();
              },
              error: async (error) => {
                console.error('Error deleting lens type:', error);
                const toast = await this.toastController.create({
                  message: 'Error al eliminar el tipo de lente',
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

  async showActions(lensType: LensType): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: lensType.name,
      buttons: [
        {
          text: 'Editar',
          icon: 'pencil-outline',
          handler: () => {
            this.openModal(lensType);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteLensType(lensType);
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
      this.filteredLensTypes = [...this.lensTypes];
      return;
    }

    this.filteredLensTypes = this.lensTypes.filter(lensType =>
      lensType.name.toLowerCase().includes(searchTerm) ||
      lensType.usage?.toLowerCase().includes(searchTerm)
    );
  }

  async handleRefresh(event: any): Promise<void> {
    await this.loadLensTypes();
    event.target.complete();
  }

  toggleReorder(): void {
    this.reorderEnabled = !this.reorderEnabled;
  }

  handleReorder(event: any): void {
    // Get the current items in display order
    const itemToMove = this.filteredLensTypes[event.detail.from];
    
    // Remove item from old position and insert at new position
    this.filteredLensTypes.splice(event.detail.from, 1);
    this.filteredLensTypes.splice(event.detail.to, 0, itemToMove);
    
    // Update sort values based on new positions
    this.filteredLensTypes.forEach((item, index) => {
      item.sort = index + 1;
    });

    // Update the main array as well
    this.lensTypes = [...this.filteredLensTypes];
    
    // Call API to update order in backend
    this.updateLensTypesOrder();
    
    // Complete the reorder
    event.detail.complete();
  }

  private updateLensTypesOrder(): void {
    // Create array of items with updated sort values
    const updatePromises = this.filteredLensTypes.map(lensType =>
      this.lensTypeService.updateLensType(lensType.documentId, { sort: lensType.sort })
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