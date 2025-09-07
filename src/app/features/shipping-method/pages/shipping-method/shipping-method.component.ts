import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController, AlertController, ToastController } from '@ionic/angular';
import { IonIcon } from '@ionic/angular/standalone';
import { ShippingMethod } from '../../../../shared/models/shipping-method.interface';
import { ShippingMethodService } from '../../services/shipping-method.service';
import { ShippingMethodDialogComponent } from '../../components/shipping-method-dialog/shipping-method-dialog.component';

import { addIcons } from 'ionicons';
import { add, addOutline } from 'ionicons/icons';

@Component({
  selector: 'app-shipping-method',
  standalone: true,
  templateUrl: './shipping-method.component.html',
  styleUrls: ['./shipping-method.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    IonIcon
  ]
})
export class ShippingMethodComponent implements OnInit {
  // Ionic mobile data and state
  shippingMethods: ShippingMethod[] = [];
  filteredMethods: ShippingMethod[] = [];
  loading = false;
  searchTerm = '';
  statusFilter = 'all';

  constructor(
    private shippingMethodService: ShippingMethodService,
    private modalController: ModalController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({
      add,
      addOutline
    });
  }

  ngOnInit(): void {
    this.loadShippingMethods();
  }

  loadShippingMethods(): void {
    this.loading = true;
    this.shippingMethodService.getShippingMethods().subscribe({
      next: (response) => {
        this.shippingMethods = response.data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading shipping methods:', error);
        this.showToast('Error al cargar los métodos de envío', 'danger');
        this.loading = false;
      }
    });
  }

  // Ionic event handlers
  onSearchChange(event: any): void {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  onStatusFilterChange(event: any): void {
    this.statusFilter = event.detail.value;
    this.applyFilters();
  }

  onMethodClick(method: ShippingMethod): void {
    this.openModal(method);
  }

  private applyFilters(): void {
    let filtered = [...this.shippingMethods];
    
    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(method => 
        method.name.toLowerCase().includes(searchLower) ||
        method.provider.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply status filter
    if (this.statusFilter !== 'all') {
      const isActive = this.statusFilter === 'active';
      filtered = filtered.filter(method => method.active === isActive);
    }
    
    this.filteredMethods = filtered;
  }

  async openModal(shippingMethod?: ShippingMethod): Promise<void> {
    const modal = await this.modalController.create({
      component: ShippingMethodDialogComponent,
      componentProps: {
        shippingMethod: shippingMethod,
        mode: shippingMethod ? 'edit' : 'create'
      }
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss();
    if (role === 'success' && data) {
      if (shippingMethod) {
        this.shippingMethodService.updateShippingMethod(shippingMethod.documentId, data).subscribe({
          next: () => {
            this.showToast('Método de envío actualizado correctamente', 'success');
            this.loadShippingMethods();
          },
          error: (error) => {
            console.error('Error updating shipping method:', error);
            this.showToast('Error al actualizar el método de envío', 'danger');
          }
        });
      } else {
        this.shippingMethodService.createShippingMethod(data).subscribe({
          next: () => {
            this.showToast('Método de envío creado correctamente', 'success');
            this.loadShippingMethods();
          },
          error: (error) => {
            console.error('Error creating shipping method:', error);
            this.showToast('Error al crear el método de envío', 'danger');
          }
        });
      }
    }
  }

  async deleteShippingMethod(method: ShippingMethod): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Está seguro de que desea eliminar el método "${method.name}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteMethod(method);
          }
        }
      ]
    });

    await alert.present();
  }

  private confirmDeleteMethod(method: ShippingMethod): void {
    this.shippingMethodService.deleteShippingMethod(method.id).subscribe({
      next: () => {
        this.shippingMethods = this.shippingMethods.filter(m => m.id !== method.id);
        this.applyFilters();
        this.showToast('Método de envío eliminado correctamente', 'success');
      },
      error: (error) => {
        console.error('Error deleting shipping method:', error);
        this.showToast('Error al eliminar el método de envío', 'danger');
      }
    });
  }

  // Helper methods
  getStatusColor(active: boolean): string {
    return active ? 'success' : 'medium';
  }

  getStatusLabel(active: boolean): string {
    return active ? 'Activo' : 'Inactivo';
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  async createShippingMethod(): Promise<void> {
    await this.openModal();
  }
} 