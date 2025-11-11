import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule, ToastController, InfiniteScrollCustomEvent, ActionSheetController, ModalController } from '@ionic/angular';
import { OrderService } from '../../services/order.service';
import { Order } from '../../../../shared/models/order.interface';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { addIcons } from 'ionicons';
import { receipt, receiptOutline, filter } from 'ionicons/icons';

@Component({
  selector: 'app-order-list',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonicModule
  ],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  // Order data and state
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  loading = true;
  
  // Pagination state
  currentPage = 1;
  pageSize = 20;
  totalItems = 0;
  hasMorePages = false;

  // Search and filter state
  searchTerm = '';
  statusFilter = 'all';

  constructor(
    private orderService: OrderService,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController,
    private modalController: ModalController
  ) {
    addIcons({ receipt, receiptOutline, filter });
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(isLoadMore = false): void {
    if (!isLoadMore) {
      this.loading = true;
    }

    this.orderService.getOrders(this.currentPage, this.pageSize).subscribe({
      next: (response: ApiResponse<Order>) => {
        // Transform data to match our structure
        const transformedOrders = response.data;

        if (isLoadMore) {
          this.orders = [...this.orders, ...transformedOrders];
        } else {
          this.orders = transformedOrders;
        }
        
        this.totalItems = response.meta.pagination.total;
        this.hasMorePages = this.currentPage < response.meta.pagination.pageCount;
        this.loading = false;
        this.applyFilters();
      },
      error: (error: any) => {
        console.error('Error loading orders:', error);
        this.showToast('Error al cargar las órdenes', 'danger');
        this.loading = false;
      }
    });
  }

  // Ionic event handlers
  onSearchChange(event: any): void {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  onFilterChange(event: any): void {
    this.statusFilter = event.detail.value;
    this.applyFilters();
  }

  async onOrderClick(order: Order): Promise<void> {
    const { OrderDetailComponent } = await import('../order-detail/order-detail.component');

    const modal = await this.modalController.create({
      component: OrderDetailComponent,
      componentProps: {
        orderId: order.id.toString()
      }
    });

    await modal.present();
  }

  loadMoreOrders(event: InfiniteScrollCustomEvent): void {
    if (this.hasMorePages) {
      this.currentPage++;
      this.loadOrders(true);
    }
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  applyFilters(): void {
    let filtered = [...this.orders];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.documentId.toLowerCase().includes(searchLower) ||
        (order.user || '').toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status_order === this.statusFilter);
    }

    this.filteredOrders = filtered;
  }

  private refreshOrders(): void {
    this.currentPage = 1;
    this.orders = [];
    this.loadOrders();
  }

  // Helper methods for status display
  getStatusSeverity(status: string): string {
    switch (status) {
      case 'awaiting_payment':
        return 'warning';
      case 'payment_approved':
        return 'info';
      case 'payment_failed':
        return 'danger';
      case 'processing':
        return 'info';
      case 'processed':
        return 'success';
      case 'shipped':
        return 'success';
      case 'delivered':
        return 'success';
      default:
        return 'secondary';
    }
  }

  // Helper methods
  getStatusLabel(status: string): string {
    switch (status) {
      case 'awaiting_payment':
        return 'Esperando pago';
      case 'payment_approved':
        return 'Pago aprobado';
      case 'payment_failed':
        return 'Pago fallido';
      case 'processing':
        return 'Procesando';
      case 'processed':
        return 'Procesado';
      case 'shipped':
        return 'Enviado';
      case 'delivered':
        return 'Entregado';
      default:
        return status;
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'awaiting_payment':
        return 'warning';
      case 'payment_approved':
        return 'success';
      case 'payment_failed':
        return 'danger';
      case 'processing':
        return 'primary';
      case 'processed':
        return 'success';
      case 'shipped':
        return 'tertiary';
      case 'delivered':
        return 'success';
      default:
        return 'medium';
    }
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

  async showFilterOptions(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Filtrar por estado',
      buttons: [
        {
          text: 'Todos los estados',
          handler: () => {
            this.statusFilter = 'all';
            this.applyFilters();
          }
        },
        {
          text: 'Esperando pago',
          handler: () => {
            this.statusFilter = 'awaiting_payment';
            this.applyFilters();
          }
        },
        {
          text: 'Pago aprobado',
          handler: () => {
            this.statusFilter = 'payment_approved';
            this.applyFilters();
          }
        },
        {
          text: 'Procesando',
          handler: () => {
            this.statusFilter = 'processing';
            this.applyFilters();
          }
        },
        {
          text: 'Enviado',
          handler: () => {
            this.statusFilter = 'shipped';
            this.applyFilters();
          }
        },
        {
          text: 'Entregado',
          handler: () => {
            this.statusFilter = 'delivered';
            this.applyFilters();
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }
} 