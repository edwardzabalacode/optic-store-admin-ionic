import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { IonicModule, AlertController, ToastController, InfiniteScrollCustomEvent, ModalController } from '@ionic/angular';
import { ProductService } from '../../../../shared/services/product.service';
import { Product } from '../../../../shared/models/product.interface';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { environment } from '../../../../../environments/environment';
import { ProductFormModalComponent } from '../../components/product-form-modal/product-form-modal.component';
import { BrandService } from '../../../../shared/services/brand.service';
import { ShapeService } from '../../../../shared/services/shape.service';
import { MaterialService } from '../../../../shared/services/material.service';
import { GenderService } from '../../../../shared/services/gender.service';
import { addIcons } from 'ionicons';
import { add, addOutline, cubeOutline, imageOutline, trashOutline, flask } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-product-list',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonicModule
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit {
  // Product data and state
  products: Product[] = [];
  filteredProducts: Product[] = [];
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
    private productService: ProductService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private modalController: ModalController,
    private cdr: ChangeDetectorRef,
    private brandService: BrandService,
    private shapeService: ShapeService,
    private materialService: MaterialService,
    private genderService: GenderService
  ) {
    addIcons({
      add,
      addOutline,
      cubeOutline,
      imageOutline,
      trashOutline,
      flask
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(isLoadMore = false): void {
    if (!isLoadMore) {
      this.loading = true;
    }

    this.productService.getProducts(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        // Transform data to match our structure
        const transformedProducts = response.data.map((product: any) => ({
          ...product,
          variants_count: product.product_variants?.length || 0,
          brand_title: product.brand?.title || 'Sin marca',
          variants_text: `${product.product_variants?.length || 0} variante(s)`,
          // Add image mapping from first product variant with full URL
          image_url: product.product_variants && product.product_variants.length > 0 
            && product.product_variants[0].images && product.product_variants[0].images.length > 0
            ? this.getFullImageUrl(product.product_variants[0].images[0].formats?.thumbnail?.url || product.product_variants[0].images[0].url) 
            : null,
          main_image: product.product_variants && product.product_variants.length > 0 
            && product.product_variants[0].images && product.product_variants[0].images.length > 0
            ? this.getFullImageUrl(product.product_variants[0].images[0].url) 
            : null
        }));

        if (isLoadMore) {
          this.products = [...this.products, ...transformedProducts];
        } else {
          this.products = transformedProducts;
        }
        
        this.totalItems = response.meta.pagination.total;
        this.hasMorePages = this.currentPage < response.meta.pagination.pageCount;
        this.loading = false;
        this.applyFilters();
      },
      error: (error: any) => {
        console.error('Error loading products:', error);
        this.showToast('Error al cargar los productos', 'danger');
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

  onProductClick(product: Product): void {
    this.editProduct(product);
  }

  onImageError(event: any): void {
    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAzMEMyNS41MjI4IDMwIDMwIDI1LjUyMjggMzAgMjBDMzAgMTQuNDc3MiAyNS41MjI4IDEwIDIwIDEwQzE0LjQ3NzIgMTAgMTAgMTQuNDc3MiAxMCAyMEMxMCAyNS41MjI4IDE0LjQ3NzIgMzAgMjAgMzBaIiBmaWxsPSIjRTVFN0VCIi8+CjxwYXRoIGQ9Ik0yMCAyNEMyMi4yMDkxIDI0IDI0IDIyLjIwOTEgMjQgMjBDMjQgMTcuNzkwOSAyMi4yMDkxIDE2IDIwIDE2QzE3Ljc5MDkgMTYgMTYgMTcuNzkwOSAxNiAyMEMxNiAyMi4yMDkxIDE3Ljc5MDkgMjQgMjAgMjRaIiBmaWxsPSIjOUNBM0FGIi8+PC9zdmc+';
  }

  loadMoreProducts(event: InfiniteScrollCustomEvent): void {
    if (this.hasMorePages) {
      this.currentPage++;
      this.loadProducts(true);
    }
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }

  applyFilters(): void {
    let filtered = [...this.products];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchLower) ||
        (product.brand?.title || '').toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (this.statusFilter !== 'all') {
      const isActive = this.statusFilter === 'active';
      filtered = filtered.filter(product => product.active === isActive);
    }

    this.filteredProducts = filtered;
  }

  // Single product actions
  async editProduct(product: Product): Promise<void> {
    const modal = await this.modalController.create({
      component: ProductFormModalComponent,
      componentProps: {
        product: product,
        mode: 'edit'
      },
      cssClass: 'large-modal'
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss();
    if (role === 'success') {
      this.showToast('Producto actualizado correctamente', 'success');
      this.refreshProducts();
    }
  }

  async createProduct(): Promise<void> {
    const modal = await this.modalController.create({
      component: ProductFormModalComponent,
      componentProps: {
        mode: 'create'
      },
      cssClass: 'large-modal'
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss();
    if (role === 'success') {
      this.showToast('Producto creado correctamente', 'success');
      this.refreshProducts();
    }
  }

  private refreshProducts(): void {
    this.currentPage = 1;
    this.products = [];
    this.loadProducts();
  }

  async deleteProduct(product: Product): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de eliminar el producto "${product.title}"?`,
      cssClass: 'delete-confirm-alert',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'alert-button-cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          cssClass: 'alert-button-delete',
          handler: () => {
            this.confirmDeleteProduct(product);
          }
        }
      ]
    });

    await alert.present();
  }

  private confirmDeleteProduct(product: Product): void {
    console.log('🗑️ Eliminando producto:', product.documentId);
    console.log('📊 Productos antes:', this.products.length);
    console.log('📊 Filtrados antes:', this.filteredProducts.length);

    this.productService.deleteProduct(product.documentId).subscribe({
      next: () => {
        // Crear nuevos arrays para forzar detección de cambios
        this.products = [...this.products.filter(p => p.documentId !== product.documentId)];
        this.filteredProducts = [...this.filteredProducts.filter(p => p.documentId !== product.documentId)];

        // Actualizar contador total
        this.totalItems = this.totalItems - 1;

        console.log('✅ Productos después:', this.products.length);
        console.log('✅ Filtrados después:', this.filteredProducts.length);

        // Forzar detección de cambios
        this.cdr.detectChanges();

        this.showToast('Producto eliminado correctamente', 'success');
      },
      error: (error: any) => {
        console.error('❌ Error deleting product:', error);
        this.showToast('Error al eliminar el producto', 'danger');
      }
    });
  }

  async toggleActive(product: Product, event: any): Promise<void> {
    // Prevenir que se abra el modal de edición al hacer click en el toggle
    event.stopPropagation();

    const newActiveState = !product.active;
    const statusText = newActiveState ? 'activo' : 'inactivo';

    // Actualizar localmente primero para feedback inmediato
    product.active = newActiveState;

    // Actualizar en el backend
    this.productService.updateProduct(product.documentId, { active: newActiveState }).subscribe({
      next: () => {
        this.showToast(`Producto marcado como ${statusText}`, 'success');
      },
      error: (error: any) => {
        // Revertir el cambio local si falla el backend
        product.active = !newActiveState;
        console.error('❌ Error updating product status:', error);
        this.showToast('Error al cambiar el estado del producto', 'danger');
      }
    });
  }

  // DEV: Create test product
  async createTestProduct(): Promise<void> {
    try {
      console.log('🧪 Creando producto de prueba...');

      // Get first available options
      const [brands, shapes, materials, genders] = await Promise.all([
        firstValueFrom(this.brandService.getBrands()),
        firstValueFrom(this.shapeService.getShapes()),
        firstValueFrom(this.materialService.getMaterials()),
        firstValueFrom(this.genderService.getGenders())
      ]);

      if (!brands.length || !shapes.length || !materials.length || !genders.length) {
        this.showToast('No hay datos suficientes para crear producto de prueba', 'danger');
        return;
      }

      const testProduct: any = {
        title: `TEST PRODUCTO DELETE ME ${Date.now()}`,
        slug: `test-producto-delete-me-${Date.now()}`,
        description: 'Este es un producto de prueba. Por favor elimínalo.',
        price: 99.99,
        sku: `TEST-${Date.now()}`,
        active: true,
        highlight: false,
        has_discount: false,
        discount_rate: 0,
        brand: brands[0].id,
        shape: shapes[0].id,
        material: materials[0].id,
        genders: [genders[0].id],
        categories: [],
        lists: [],
        sizes: []
      };

      console.log('📦 Datos del producto:', testProduct);

      const result = await firstValueFrom(this.productService.createProduct(testProduct));

      console.log('✅ Producto creado:', result);
      this.showToast('Producto de prueba creado correctamente', 'success');

      // Refresh the list
      this.refreshProducts();
    } catch (error: any) {
      console.error('❌ Error creando producto de prueba:', error);
      this.showToast('Error al crear producto de prueba: ' + (error.message || 'Error desconocido'), 'danger');
    }
  }

  // Helper methods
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

  // Helper method to construct full image URL
  private getFullImageUrl(relativeUrl: string | null): string | null {
    if (!relativeUrl) return null;
    
    // If URL is already absolute, return as is
    if (relativeUrl.startsWith('http')) {
      return relativeUrl;
    }
    
    // Construct full URL with IMAGE_URL from environment
    return `${environment.IMAGE_URL}${relativeUrl}`;
  }
}
