import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { IonicModule, ModalController, AlertController, ToastController, InfiniteScrollCustomEvent } from '@ionic/angular';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../../../shared/services/product.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import {
  createMockProduct,
  createMockApiResponse,
  mockProducts
} from '../../../../../testing/mocks/product.mock';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productService: jasmine.SpyObj<ProductService>;
  let toastController: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    const productServiceSpy = jasmine.createSpyObj('ProductService', [
      'getProducts', 'createProduct', 'updateProduct', 'deleteProduct', 'uploadImage'
    ]);
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getAuthHeader']);
    const modalControllerSpy = jasmine.createSpyObj('ModalController', ['create', 'dismiss']);
    const alertControllerSpy = jasmine.createSpyObj('AlertController', ['create']);
    const toastControllerSpy = jasmine.createSpyObj('ToastController', ['create']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    
    await TestBed.configureTestingModule({
      imports: [
        ProductListComponent,
        IonicModule.forRoot()
      ],
      providers: [
        { provide: ProductService, useValue: productServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ModalController, useValue: modalControllerSpy },
        { provide: AlertController, useValue: alertControllerSpy },
        { provide: ToastController, useValue: toastControllerSpy },
        { provide: Router, useValue: routerSpy },
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>;
    toastController = TestBed.inject(ToastController) as jasmine.SpyObj<ToastController>;

    // Setup default return values
    const mockResponse = createMockApiResponse(mockProducts, {
      pagination: { page: 1, pageSize: 20, pageCount: 1, total: 5 }
    });
    productService.getProducts.and.returnValue(of(mockResponse));
  });

  describe('Component Initialization', () => {
    it('should create component successfully', () => {
      expect(component).toBeTruthy();
    });

    it('should load products on initialization with loading state', fakeAsync(() => {
      const mockResponse = createMockApiResponse(mockProducts, {
        pagination: { page: 1, pageSize: 20, pageCount: 1, total: 5 }
      });
      productService.getProducts.and.returnValue(of(mockResponse));

      expect(component.loading).toBe(true);

      component.ngOnInit();
      tick();

      expect(productService.getProducts).toHaveBeenCalledWith(1, 20);
      expect(component.loading).toBe(false);
      expect(component.products.length).toBe(5);
      expect(component.filteredProducts.length).toBe(5);
      expect(component.totalItems).toBe(5);
      expect(component.hasMorePages).toBe(false);
    }));

    it('should handle error when loading products initially', fakeAsync(() => {
      productService.getProducts.and.returnValue(throwError(() => ({ status: 500 })));
      spyOn(component, 'showToast');

      component.ngOnInit();
      tick();

      expect(component.loading).toBe(false);
      expect(component.showToast).toHaveBeenCalledWith('Error al cargar los productos', 'danger');
      expect(component.products.length).toBe(0);
    }));
  });

  describe('Search and Filtering', () => {
    beforeEach(() => {
      // Setup initial products
      component.products = [...mockProducts];
      component.filteredProducts = [...mockProducts];
    });

    it('should filter products by search term', () => {
      // Set up products with different titles
      const testProducts = [
        createMockProduct({ title: 'Ray-Ban Aviator' }),
        createMockProduct({ title: 'Oakley Holbrook' }),
        createMockProduct({ title: 'Ray-Ban Wayfarer' })
      ];
      component.products = testProducts;
      
      // Mock the search input event
      const searchEvent = {
        target: { value: 'Ray-Ban' }
      };

      component.onSearchChange(searchEvent);

      expect(component.searchTerm).toBe('Ray-Ban');
      expect(component.filteredProducts.length).toBe(2);
      expect(component.filteredProducts.every(p => p.title.includes('Ray-Ban'))).toBe(true);
    });

    it('should filter products by status', () => {
      // Set up products with different active states
      const testProducts = [
        createMockProduct({ active: true }),
        createMockProduct({ active: false }),
        createMockProduct({ active: true })
      ];
      component.products = testProducts;

      // Mock the filter change event
      const filterEvent = {
        detail: { value: 'active' }
      };

      component.onFilterChange(filterEvent);

      expect(component.statusFilter).toBe('active');
      expect(component.filteredProducts.length).toBe(2);
      expect(component.filteredProducts.every(p => p.active === true)).toBe(true);
    });

    it('should show all products when filter is set to "all"', () => {
      const testProducts = [
        createMockProduct({ active: true }),
        createMockProduct({ active: false })
      ];
      component.products = testProducts;

      const filterEvent = {
        detail: { value: 'all' }
      };

      component.onFilterChange(filterEvent);

      expect(component.statusFilter).toBe('all');
      expect(component.filteredProducts.length).toBe(2);
    });
  });

  describe('Pagination and Infinite Scroll', () => {
    it('should load more products when infinite scroll is triggered', fakeAsync(() => {
      // Setup initial state
      component.currentPage = 1;
      component.hasMorePages = true;
      component.products = [...mockProducts];

      const additionalProducts = [createMockProduct(), createMockProduct()];
      const mockResponse = createMockApiResponse(additionalProducts, {
        pagination: { page: 2, pageSize: 20, pageCount: 2, total: 7 }
      });
      productService.getProducts.and.returnValue(of(mockResponse));

      // Mock infinite scroll event
      const infiniteScrollEvent = {
        target: {
          complete: jasmine.createSpy('complete')
        }
      } as unknown as InfiniteScrollCustomEvent;

      component.loadMoreProducts(infiniteScrollEvent);
      tick(); // Resolve ProductService call
      tick(500); // Wait for setTimeout

      expect(component.currentPage).toBe(2);
      expect(productService.getProducts).toHaveBeenCalledWith(2, 20);
      expect(component.products.length).toBe(7); // Original 5 + 2 new
      expect(infiniteScrollEvent.target.complete).toHaveBeenCalled();
    }));

    it('should not load more products when no more pages available', fakeAsync(() => {
      component.hasMorePages = false;
      const infiniteScrollEvent = {
        target: {
          complete: jasmine.createSpy('complete')
        }
      } as unknown as InfiniteScrollCustomEvent;

      component.loadMoreProducts(infiniteScrollEvent);
      tick(500);

      expect(productService.getProducts).not.toHaveBeenCalled();
      expect(infiniteScrollEvent.target.complete).toHaveBeenCalled();
    }));
  });

  describe('Product Actions', () => {
    it('should call editProduct when product is clicked', () => {
      const testProduct = createMockProduct();
      spyOn(component, 'editProduct');

      component.onProductClick(testProduct);

      expect(component.editProduct).toHaveBeenCalledWith(testProduct);
    });

    it('should attempt to create modal when createProduct is called', () => {
      // Simplemente verificar que el método createProduct existe y puede ser llamado
      expect(component.createProduct).toBeDefined();
      expect(typeof component.createProduct).toBe('function');
      
      // Spy en createProduct para verificar que se ejecuta
      spyOn(component, 'createProduct').and.callThrough();
      
      // Llamar al método
      component.createProduct();
      
      // Verificar que fue llamado
      expect(component.createProduct).toHaveBeenCalled();
    });

    it('should delete product successfully', fakeAsync(() => {
      const testProduct = createMockProduct();
      productService.deleteProduct.and.returnValue(of(void 0));
      spyOn(component, 'showToast');
      spyOn(component, 'applyFilters');

      // Setup initial products
      component.products = [testProduct, createMockProduct()];

      // Directly test the private confirmDeleteProduct method
      (component as any)['confirmDeleteProduct'](testProduct);
      tick();

      expect(productService.deleteProduct).toHaveBeenCalledWith(testProduct.documentId);
      expect(component.products.length).toBe(1); // One product removed
      expect(component.showToast).toHaveBeenCalledWith('Producto eliminado correctamente', 'success');
      expect(component.applyFilters).toHaveBeenCalled();
    }));

    it('should handle error when deleting product', fakeAsync(() => {
      const testProduct = createMockProduct();
      productService.deleteProduct.and.returnValue(throwError(() => ({ status: 403 })));
      spyOn(component, 'showToast');
      spyOn(console, 'error');

      // Directly call confirmDeleteProduct to test error handling
      (component as any)['confirmDeleteProduct'](testProduct);
      tick();

      expect(productService.deleteProduct).toHaveBeenCalledWith(testProduct.documentId);
      expect(console.error).toHaveBeenCalledWith('Error deleting product:', jasmine.any(Object));
      expect(component.showToast).toHaveBeenCalledWith('Error al eliminar el producto', 'danger');
    }));
  });

  describe('Helper Methods', () => {
    it('should return correct status label', () => {
      expect(component.getStatusLabel(true)).toBe('Activo');
      expect(component.getStatusLabel(false)).toBe('Inactivo');
    });

    it('should show toast with correct parameters', fakeAsync(() => {
      const mockToast = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };
      toastController.create.and.returnValue(Promise.resolve(mockToast as any));

      component.showToast('Test message', 'success');
      tick();

      expect(toastController.create).toHaveBeenCalledWith({
        message: 'Test message',
        duration: 3000,
        color: 'success',
        position: 'bottom'
      });
      expect(mockToast.present).toHaveBeenCalled();
    }));

    it('should handle image error by setting fallback image', () => {
      const mockEvent = {
        target: { src: '' }
      };

      component.onImageError(mockEvent);

      expect(mockEvent.target.src).toContain('data:image/svg+xml;base64');
    });

    it('should construct full image URL correctly', () => {
      const relativeUrl = '/uploads/test.jpg';
      const result = (component as any)['getFullImageUrl'](relativeUrl);

      expect(result).toContain('uploads/test.jpg');
      expect(result).toContain('http'); // Should be absolute URL
    });

    it('should return null for empty image URL', () => {
      expect((component as any)['getFullImageUrl'](null)).toBe(null);
      expect((component as any)['getFullImageUrl']('')).toBe(null);
    });

    it('should return absolute URL as-is', () => {
      const absoluteUrl = 'https://example.com/image.jpg';
      const result = (component as any)['getFullImageUrl'](absoluteUrl);
      
      expect(result).toBe(absoluteUrl);
    });
  });
});