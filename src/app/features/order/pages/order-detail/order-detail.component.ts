import { Component, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { Order, OrderStatus } from '../../../../shared/models/order.interface';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController, AlertController, ActionSheetController, ModalController } from '@ionic/angular';
import { environment } from '../../../../../environments/environment';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {
  @Input() orderId?: string;

  order: Order | null = null;
  loading = true;
  OrderStatus = OrderStatus;
  private openLensDetails: Set<string> = new Set();
  IMAGE_URL = environment.IMAGE_URL;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private toastController: ToastController,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController,
    private modalController: ModalController
  ) {
    addIcons({ close });
  }

  ngOnInit(): void {
    // Try to get orderId from Input (modal) first, then from route params
    const orderId = this.orderId || this.route.snapshot.paramMap.get('id');
    console.log('Order ID:', orderId);
    if (orderId) {
      this.loadOrder(orderId);
    }
  }

  loadOrder(id: string): void {
    console.log('Loading order with ID:', id);
    this.loading = true;
    this.orderService.getOrderById(id).subscribe({
      next: (response: any) => {
        this.order = response.data;
        console.log('Order data:', this.order);
        if (this.order?.order_items?.[0]?.order_prescription) {
          const prescription = this.order.order_items[0].order_prescription;
          console.log('Prescription data:', prescription);
          console.log('Right sphere value:', prescription.right_sphere);
          console.log('Right sphere type:', typeof prescription.right_sphere);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading order:', error);
        this.loading = false;
      }
    });
  }

  async updateStatus(newStatus: OrderStatus): Promise<void> {
    if (!this.order) return;

    const alert = await this.alertController.create({
      header: 'Confirmar cambio de estado',
      message: `¿Estás seguro de cambiar el estado a "${this.getStatusLabel(newStatus)}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Confirmar',
          handler: () => {
            this.confirmUpdateStatus(newStatus);
          }
        }
      ]
    });

    await alert.present();
  }

  private confirmUpdateStatus(newStatus: OrderStatus): void {
    if (!this.order) return;

    this.loading = true;
    this.orderService.updateOrderStatus(this.order.id.toString(), newStatus).subscribe({
      next: (updatedOrder) => {
        this.order!.status_order = updatedOrder.status_order;
        this.showToast('Estado actualizado correctamente', 'success');
        this.loading = false;
      },
      error: (error) => {
        console.error('Error updating order status:', error);
        this.showToast('Error al actualizar el estado', 'danger');
        this.loading = false;
      }
    });
  }

  canUpdateToProcessed(): boolean {
    return this.order?.status_order === OrderStatus.PaymentApproved;
  }

  canUpdateToShipped(): boolean {
    return this.order?.status_order === OrderStatus.Processed;
  }

  canUpdateToDelivered(): boolean {
    return this.order?.status_order === OrderStatus.Shipped;
  }

  getLensOptions(lensOptions: any[]): string {
    if (!lensOptions || lensOptions.length === 0) {
      return '';
    }
    return lensOptions.map(opt => opt.name).join(', ');
  }

  toggleLensDetails(itemId: string): void {
    if (this.openLensDetails.has(itemId)) {
      this.openLensDetails.delete(itemId);
    } else {
      this.openLensDetails.add(itemId);
    }
  }

  isLensDetailsOpen(itemId: string): boolean {
    return this.openLensDetails.has(itemId);
  }

  getStatusClass(status: string): string {
    return {
      'awaiting_payment': 'status-awaiting',
      'payment_approved': 'status-approved',
      'payment_failed': 'status-failed',
      'processing': 'status-processing',
      'processed': 'status-processed',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered'
    }[status] || '';
  }

  getFormattedColors(colors: any[]): string {
    if (!colors || colors.length === 0) return '';
    if (colors.length === 1) return colors[0].name;
    return colors.map(color => color.name).join(' / ');
  }

  getStatusLabel(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.AwaitingPayment:
        return 'Esperando pago';
      case OrderStatus.PaymentApproved:
        return 'Pago aprobado';
      case OrderStatus.PaymentFailed:
        return 'Pago fallido';
      case OrderStatus.Processing:
        return 'Procesando';
      case OrderStatus.Processed:
        return 'Procesado';
      case OrderStatus.Shipped:
        return 'Enviado';
      case OrderStatus.Delivered:
        return 'Entregado';
      case OrderStatus.Completed:
        return 'Completado';
      case OrderStatus.Cancelled:
        return 'Cancelado';
      default:
        return status;
    }
  }

  getStatusColor(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.AwaitingPayment:
        return 'warning';
      case OrderStatus.PaymentApproved:
      case OrderStatus.Processed:
      case OrderStatus.Delivered:
      case OrderStatus.Completed:
        return 'success';
      case OrderStatus.PaymentFailed:
      case OrderStatus.Cancelled:
        return 'danger';
      case OrderStatus.Processing:
        return 'primary';
      case OrderStatus.Shipped:
        return 'tertiary';
      default:
        return 'medium';
    }
  }

  async showStatusActions(): Promise<void> {
    if (!this.order) return;

    const buttons = [];

    if (this.canUpdateToProcessed()) {
      buttons.push({
        text: 'Marcar como Procesado',
        handler: () => this.updateStatus(OrderStatus.Processed)
      });
    }

    if (this.canUpdateToShipped()) {
      buttons.push({
        text: 'Marcar como Enviado',
        handler: () => this.updateStatus(OrderStatus.Shipped)
      });
    }

    if (this.canUpdateToDelivered()) {
      buttons.push({
        text: 'Marcar como Entregado',
        handler: () => this.updateStatus(OrderStatus.Delivered)
      });
    }

    if (buttons.length === 0) {
      await this.showToast('No hay actualizaciones de estado disponibles', 'warning');
      return;
    }

    buttons.push({
      text: 'Cancelar',
      role: 'cancel'
    });

    const actionSheet = await this.actionSheetController.create({
      header: 'Actualizar Estado',
      buttons
    });

    await actionSheet.present();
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

  goBack(): void {
    this.modalController.dismiss();
  }
} 