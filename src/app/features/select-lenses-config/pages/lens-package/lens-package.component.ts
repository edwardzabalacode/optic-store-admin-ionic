import { Component, OnInit, inject } from '@angular/core';
import { LensPackage } from '../../../../shared/models/lens-package.interface';
import { LensPackageService } from '../../services/lens-package.service';
import { LensPackageDialogComponent } from '../../components/lens-package-dialog/lens-package-dialog.component';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { CommonModule, TitleCasePipe } from '@angular/common';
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
  cubeOutline,
  cashOutline,
  star,
  list,
  reorderThree
} from 'ionicons/icons';

@Component({
  selector: 'app-lens-package',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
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
  templateUrl: './lens-package.component.html',
  styleUrls: ['./lens-package.component.scss']
})
export class LensPackageComponent implements OnInit {
  lensPackages: LensPackage[] = [];
  filteredLensPackages: LensPackage[] = [];
  loading = true;
  searchTerm = '';
  reorderEnabled = false;
  
  private modalController = inject(ModalController);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);

  constructor(
    private lensPackageService: LensPackageService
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
      cubeOutline,
      cashOutline,
      star,
      list,
      reorderThree
    });
  }

  ngOnInit(): void {
    this.loadLensPackages();
  }

  loadLensPackages(): void {
    this.loading = true;
    this.lensPackageService.getLensPackages().subscribe({
      next: (response: ApiResponse<LensPackage>) => {
        this.lensPackages = response.data;
        this.filteredLensPackages = [...this.lensPackages];
        this.loading = false;
      },
      error: async (error) => {
        console.error('Error loading lens packages:', error);
        this.loading = false;
        const toast = await this.toastController.create({
          message: 'Error al cargar los paquetes de lentes',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async openModal(lensPackage?: LensPackage): Promise<void> {
    const modal = await this.modalController.create({
      component: LensPackageDialogComponent,
      componentProps: { lensPackage },
      presentingElement: undefined
    });

    modal.onDidDismiss().then(async (result) => {
      if (result.data) {
        if (lensPackage) {
          await this.updateLensPackage(lensPackage.documentId, result.data);
        } else {
          await this.createLensPackage(result.data);
        }
      }
    });

    return await modal.present();
  }

  private async createLensPackage(lensPackageData: any): Promise<void> {
    this.lensPackageService.createLensPackage(lensPackageData).subscribe({
      next: async () => {
        this.loadLensPackages();
        const toast = await this.toastController.create({
          message: 'Paquete de lente creado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error creating lens package:', error);
        const toast = await this.toastController.create({
          message: 'Error al crear el paquete de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  private async updateLensPackage(documentId: string, lensPackageData: any): Promise<void> {
    this.lensPackageService.updateLensPackage(documentId, lensPackageData).subscribe({
      next: async () => {
        this.loadLensPackages();
        const toast = await this.toastController.create({
          message: 'Paquete de lente actualizado exitosamente',
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        await toast.present();
      },
      error: async (error) => {
        console.error('Error updating lens package:', error);
        const toast = await this.toastController.create({
          message: 'Error al actualizar el paquete de lente',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  async deleteLensPackage(lensPackage: LensPackage): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que deseas eliminar el paquete "${lensPackage.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.lensPackageService.deleteLensPackage(lensPackage.id).subscribe({
              next: async () => {
                this.loadLensPackages();
                const toast = await this.toastController.create({
                  message: 'Paquete de lente eliminado exitosamente',
                  duration: 2000,
                  color: 'success',
                  position: 'bottom'
                });
                await toast.present();
              },
              error: async (error) => {
                console.error('Error deleting lens package:', error);
                const toast = await this.toastController.create({
                  message: 'Error al eliminar el paquete de lente',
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

  async showActions(lensPackage: LensPackage): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: lensPackage.title,
      buttons: [
        {
          text: 'Editar',
          icon: 'pencil-outline',
          handler: () => {
            this.openModal(lensPackage);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteLensPackage(lensPackage);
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
      this.filteredLensPackages = [...this.lensPackages];
      return;
    }

    this.filteredLensPackages = this.lensPackages.filter(lensPackage =>
      lensPackage.title.toLowerCase().includes(searchTerm) ||
      lensPackage.description?.toLowerCase().includes(searchTerm) ||
      lensPackage.type?.toLowerCase().includes(searchTerm)
    );
  }

  async handleRefresh(event: any): Promise<void> {
    await this.loadLensPackages();
    event.target.complete();
  }

  toggleReorder(): void {
    this.reorderEnabled = !this.reorderEnabled;
  }

  handleReorder(event: any): void {
    // Get the current items in display order
    const itemToMove = this.filteredLensPackages[event.detail.from];
    
    // Remove item from old position and insert at new position
    this.filteredLensPackages.splice(event.detail.from, 1);
    this.filteredLensPackages.splice(event.detail.to, 0, itemToMove);
    
    // Update sort values based on new positions
    this.filteredLensPackages.forEach((item, index) => {
      item.sort = index + 1;
    });

    // Update the main array as well
    this.lensPackages = [...this.filteredLensPackages];
    
    // Call API to update order in backend
    this.updateLensPackagesOrder();
    
    // Complete the reorder
    event.detail.complete();
  }

  private updateLensPackagesOrder(): void {
    // Create array of items with updated sort values - use documentId for packages
    const updatePromises = this.filteredLensPackages.map(lensPackage => 
      this.lensPackageService.updateLensPackage(lensPackage.documentId, { sort: lensPackage.sort })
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
