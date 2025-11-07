import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { ProductFormModalComponent } from './product-form-modal.component';
import { ProductService } from '../../../../shared/services/product.service';
import { CategoryService } from '../../../../shared/services/category.service';
import { BrandService } from '../../../../shared/services/brand.service';
import { ShapeService } from '../../../../shared/services/shape.service';
import { MaterialService } from '../../../../shared/services/material.service';
import { LensStyleService } from '../../../../shared/services/lens-style.service';
import { GenderService } from '../../../../shared/services/gender.service';
import { SizeService } from '../../../../shared/services/size.service';
import { GoodListService } from '../../../../shared/services/good-list.service';
import { of, throwError } from 'rxjs';
import {
  createMockProduct,
  createMockProductVariant,
  createMockApiResponse,
  mockBrands,
  mockCategories
} from '../../../../../testing/mocks/product.mock';

// Mock component dependencies
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-product-variants',
  template: '<div>Mock Product Variants</div>',
  standalone: true
})
class MockProductVariantsComponent {
  @Input() parentForm: any;
}

@Component({
  selector: 'app-ui-input',
  template: '<div>Mock UI Input</div>',
  standalone: true
})
class MockUiInputComponent {
  @Input() control: any;
  @Input() label: string = '';
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() errorMessage: string = '';
}

@Component({
  selector: 'app-ui-button',
  template: '<button><ng-content></ng-content></button>',
  standalone: true
})
class MockUiButtonComponent {
  @Input() type: string = 'button';
  @Input() color: string = 'primary';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
}

describe('ProductFormModalComponent', () => {
  let component: ProductFormModalComponent;
  let fixture: ComponentFixture<ProductFormModalComponent>;
  let productService: jasmine.SpyObj<ProductService>;
  let modalController: jasmine.SpyObj<ModalController>;
  let toastController: jasmine.SpyObj<ToastController>;
  let categoryService: jasmine.SpyObj<CategoryService>;
  let brandService: jasmine.SpyObj<BrandService>;
  let shapeService: jasmine.SpyObj<ShapeService>;
  let materialService: jasmine.SpyObj<MaterialService>;
  let lensStyleService: jasmine.SpyObj<LensStyleService>;
  let genderService: jasmine.SpyObj<GenderService>;
  let sizeService: jasmine.SpyObj<SizeService>;
  let goodListService: jasmine.SpyObj<GoodListService>;

  beforeEach(async () => {
    const productServiceSpy = jasmine.createSpyObj('ProductService', [
      'createProduct', 'updateProduct', 'uploadImage'
    ]);
    const modalControllerSpy = jasmine.createSpyObj('ModalController', ['dismiss']);
    const toastControllerSpy = jasmine.createSpyObj('ToastController', ['create']);
    const categoryServiceSpy = jasmine.createSpyObj('CategoryService', ['getCategories']);
    const brandServiceSpy = jasmine.createSpyObj('BrandService', ['getBrands']);
    const shapeServiceSpy = jasmine.createSpyObj('ShapeService', ['getShapes']);
    const materialServiceSpy = jasmine.createSpyObj('MaterialService', ['getMaterials']);
    const lensStyleServiceSpy = jasmine.createSpyObj('LensStyleService', ['getLensStyles']);
    const genderServiceSpy = jasmine.createSpyObj('GenderService', ['getGenders']);
    const sizeServiceSpy = jasmine.createSpyObj('SizeService', ['getSizes']);
    const goodListServiceSpy = jasmine.createSpyObj('GoodListService', ['getGoodLists']);

    await TestBed.configureTestingModule({
      imports: [
        ProductFormModalComponent,
        ReactiveFormsModule,
        IonicModule.forRoot(),
        MockProductVariantsComponent,
        MockUiInputComponent,
        MockUiButtonComponent
      ],
      providers: [
        FormBuilder,
        { provide: ProductService, useValue: productServiceSpy },
        { provide: ModalController, useValue: modalControllerSpy },
        { provide: ToastController, useValue: toastControllerSpy },
        { provide: CategoryService, useValue: categoryServiceSpy },
        { provide: BrandService, useValue: brandServiceSpy },
        { provide: ShapeService, useValue: shapeServiceSpy },
        { provide: MaterialService, useValue: materialServiceSpy },
        { provide: LensStyleService, useValue: lensStyleServiceSpy },
        { provide: GenderService, useValue: genderServiceSpy },
        { provide: SizeService, useValue: sizeServiceSpy },
        { provide: GoodListService, useValue: goodListServiceSpy },
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormModalComponent);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>;
    modalController = TestBed.inject(ModalController) as jasmine.SpyObj<ModalController>;
    toastController = TestBed.inject(ToastController) as jasmine.SpyObj<ToastController>;
    categoryService = TestBed.inject(CategoryService) as jasmine.SpyObj<CategoryService>;
    brandService = TestBed.inject(BrandService) as jasmine.SpyObj<BrandService>;
    shapeService = TestBed.inject(ShapeService) as jasmine.SpyObj<ShapeService>;
    materialService = TestBed.inject(MaterialService) as jasmine.SpyObj<MaterialService>;
    lensStyleService = TestBed.inject(LensStyleService) as jasmine.SpyObj<LensStyleService>;
    genderService = TestBed.inject(GenderService) as jasmine.SpyObj<GenderService>;
    sizeService = TestBed.inject(SizeService) as jasmine.SpyObj<SizeService>;
    goodListService = TestBed.inject(GoodListService) as jasmine.SpyObj<GoodListService>;

    // Setup default mock responses
    categoryService.getCategories.and.returnValue(of(mockCategories));
    brandService.getBrands.and.returnValue(of(mockBrands));
    shapeService.getShapes.and.returnValue(of([]));
    materialService.getMaterials.and.returnValue(of([]));
    lensStyleService.getLensStyles.and.returnValue(of([]));
    genderService.getGenders.and.returnValue(of([]));
    sizeService.getSizes.and.returnValue(of([]));
    goodListService.getGoodLists.and.returnValue(of([]));

    // Setup modal controller to return resolved promise
    modalController.dismiss.and.returnValue(Promise.resolve(true));

    const mockToast = {
      present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
    };
    toastController.create.and.returnValue(Promise.resolve(mockToast as any));
  });

  describe('Component Initialization', () => {
    it('should create component successfully', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize in create mode by default', () => {
      expect(component.mode).toBe('create');
      expect(component.isEditMode).toBe(false);
    });

    it('should initialize form with default values', () => {
      expect(component.productForm).toBeDefined();
      expect(component.productForm.get('title')?.value).toBe('');
      expect(component.productForm.get('active')?.value).toBe(true);
      expect(component.productForm.get('highlight')?.value).toBe(false);
    });

    it('should load relation data on initialization', fakeAsync(() => {
      component.ngOnInit();
      tick();

      expect(categoryService.getCategories).toHaveBeenCalled();
      expect(brandService.getBrands).toHaveBeenCalled();
      expect(component.categories.length).toBe(mockCategories.length);
      expect(component.brands.length).toBe(mockBrands.length);
      expect(component.loading).toBe(false);
    }));

    it('should handle error when loading relation data', fakeAsync(() => {
      categoryService.getCategories.and.returnValue(throwError(() => new Error('Service error')));
      spyOn(console, 'error');

      component.ngOnInit();
      tick();

      expect(console.error).toHaveBeenCalledWith('Error loading relation data:', jasmine.any(Error));
      expect(component.loading).toBe(false);
      // Verificar que se crea un toast (indirectamente)
      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        message: 'Error al cargar datos del formulario',
        color: 'danger'
      }));
    }));
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should validate required fields', () => {
      const form = component.productForm;
      
      // Form should be invalid initially
      expect(form.valid).toBe(false);
      
      // Check specific required fields
      expect(form.get('title')?.hasError('required')).toBe(true);
      expect(form.get('description')?.hasError('required')).toBe(true);
      expect(form.get('brand')?.hasError('required')).toBe(true);
      expect(form.get('shape')?.hasError('required')).toBe(true);
    });

    it('should validate minimum length for title and description', () => {
      const form = component.productForm;
      
      // Test title min length
      form.get('title')?.setValue('ab'); // Less than 3 characters
      expect(form.get('title')?.hasError('minlength')).toBe(true);
      
      // Test description min length
      form.get('description')?.setValue('short'); // Less than 10 characters
      expect(form.get('description')?.hasError('minlength')).toBe(true);
    });

    it('should validate all mandatory fields marked with asterisk (*)', () => {
      const form = component.productForm;
      
      // Clear all required fields
      form.patchValue({
        title: '',
        slug: '',
        price: null,
        sku: '',
        description: '',
        brand: null,
        shape: null,
        material: null,
        genders: null
      });
      
      // Check all mandatory fields are invalid
      expect(form.get('title')?.hasError('required')).toBe(true);
      expect(form.get('slug')?.hasError('required')).toBe(true);
      expect(form.get('price')?.hasError('required')).toBe(true);
      expect(form.get('sku')?.hasError('required')).toBe(true);
      expect(form.get('description')?.hasError('required')).toBe(true);
      expect(form.get('brand')?.hasError('required')).toBe(true);
      expect(form.get('shape')?.hasError('required')).toBe(true);
      expect(form.get('material')?.hasError('required')).toBe(true);
      expect(form.get('genders')?.hasError('required')).toBe(true);
      
      expect(form.valid).toBe(false);
    });

    it('should be valid with only mandatory fields filled', () => {
      const form = component.productForm;
      
      // Fill only mandatory fields
      form.patchValue({
        title: 'Valid Product Title',
        slug: 'valid-product-title',
        price: 99.99,
        sku: 'VALID123',
        description: 'Valid description with enough length for validation',
        brand: 1,
        shape: 1,
        material: 1,
        genders: [1]
      });
      
      expect(form.valid).toBe(true);
    });

    it('should allow optional fields to remain empty', () => {
      const form = component.productForm;
      
      // Fill mandatory fields and leave optional ones empty
      form.patchValue({
        title: 'Valid Product Title',
        slug: 'valid-product-title',
        price: 99.99,
        sku: 'VALID123',
        description: 'Valid description with enough length for validation',
        brand: 1,
        shape: 1,
        material: 1,
        genders: [1],
        // Optional fields left empty/default
        categories: [],
        lists: [],
        style: null,
        sizes: [],
        frontal_shape_size: '',
        rod_shape_size: '',
        lens_width: '',
        lens_height: '',
        bridge_size: '',
        active: true,
        highlight: false,
        has_discount: false,
        discount_rate: 0
      });
      
      expect(form.valid).toBe(true);
      expect(form.get('categories')?.value).toEqual([]);
      expect(form.get('style')?.value).toBe(null);
      expect(form.get('frontal_shape_size')?.value).toBe('');
    });

    it('should validate price and discount rate ranges', () => {
      const form = component.productForm;
      
      // Test negative price
      form.get('price')?.setValue(-10);
      expect(form.get('price')?.hasError('min')).toBe(true);
      
      // Test discount rate over 100
      form.get('discount_rate')?.setValue(150);
      expect(form.get('discount_rate')?.hasError('max')).toBe(true);
    });

    it('should auto-generate slug from title', () => {
      const form = component.productForm;
      
      form.get('title')?.setValue('Test Product Name');
      
      expect(form.get('slug')?.value).toBe('test-product-name');
    });
  });

  describe('Edit Mode', () => {
    beforeEach(() => {
      component.mode = 'edit';
      component.product = createMockProduct({
        title: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        active: false
      });
    });

    it('should load product data in edit mode', () => {
      component.ngOnInit();

      expect(component.isEditMode).toBe(true);
      expect(component.productForm.get('title')?.value).toBe('Test Product');
      expect(component.productForm.get('description')?.value).toBe('Test Description');
      expect(component.productForm.get('price')?.value).toBe(99.99);
      expect(component.productForm.get('active')?.value).toBe(false);
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      fixture.detectChanges();
      
      // Fill form with valid data
      component.productForm.patchValue({
        title: 'Test Product',
        description: 'Test Description for testing',
        price: 50,
        sku: 'TEST123',
        brand: 1,
        shape: 1,
        genders: [1],
        material: 1
      });
    });

    it('should verify form submission logic without modal interaction', () => {
      // Clear form to ensure it's in invalid state (no data)
      component.productForm.patchValue({
        title: '',
        description: '',
        price: null,
        sku: '',
        brand: null,
        shape: null,
        genders: null,
        material: null
      });
      
      // Test form validation prevents submission when invalid
      expect(component.productForm.valid).toBe(false); // Form should be invalid initially
      
      // Reset the spy that's already created in beforeEach
      productService.createProduct.calls.reset();
      
      component.onSubmit();
      
      expect(productService.createProduct).not.toHaveBeenCalled();
    });

    it('should initialize correctly in edit mode', () => {
      const testProduct = createMockProduct({ 
        title: 'Test Product',
        documentId: 'test-doc-id' 
      });
      
      component.mode = 'edit';
      component.product = testProduct;
      
      expect(component.isEditMode).toBe(true);
      
      // Test that edit mode properly sets up the component
      component.ngOnInit();
      
      expect(component.mode).toBe('edit');
      expect(component.product).toEqual(testProduct);
    });

    it('should handle form submission errors', fakeAsync(() => {
      productService.createProduct.and.returnValue(throwError(() => new Error('Save error')));
      spyOn(console, 'error');

      component.onSubmit();
      tick();

      expect(console.error).toHaveBeenCalledWith('Error saving product:', jasmine.any(Error));
      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        message: 'Error al guardar el producto',
        color: 'danger'
      }));
      expect(component.loading).toBe(false);
    }));

    it('should show validation error for invalid form', () => {
      // Clear form to make it invalid
      component.productForm.patchValue({
        title: '',
        description: '',
        brand: null
      });

      component.onSubmit();

      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        message: 'Por favor, complete todos los campos requeridos',
        color: 'warning'
      }));
      expect(productService.createProduct).not.toHaveBeenCalled();
    });
  });

  describe('Modal Actions', () => {
    it('should have dismiss method available', () => {
      expect(component.dismiss).toBeDefined();
      expect(typeof component.dismiss).toBe('function');
    });
  });

  describe('Product Variants Initialization', () => {
    it('should initialize with empty variants array by default', () => {
      const variantsArray = component.variantsFormArray;
      expect(variantsArray.length).toBe(0);
    });

    it('should allow form to be valid even with empty variants array', () => {
      const form = component.productForm;
      
      // Fill all mandatory fields except variants
      form.patchValue({
        title: 'Valid Product Title',
        slug: 'valid-product-title',
        price: 99.99,
        sku: 'VALID123',
        description: 'Valid description with enough length for validation',
        brand: 1,
        shape: 1,
        material: 1,
        genders: [1]
      });
      
      // Variants array should be empty but form should still be valid
      const variantsArray = component.variantsFormArray;
      expect(variantsArray.length).toBe(0);
      expect(form.valid).toBe(true);
    });

    it('should load existing variants in edit mode', () => {
      const testProduct = createMockProduct({
        title: 'Test Product',
        product_variants: [
          createMockProductVariant(),
          createMockProductVariant()
        ]
      });
      
      component.mode = 'edit';
      component.product = testProduct;
      
      component.ngOnInit();
      
      const variantsArray = component.variantsFormArray;
      expect(variantsArray.length).toBe(2);
    });
  });

  describe('Auto-Generated Features', () => {
    it('should auto-generate slug when title changes', fakeAsync(() => {
      fixture.detectChanges(); // Ensure form is set up

      const titleControl = component.productForm.get('title');
      titleControl?.setValue('Test Product Name');
      tick();

      const slugControl = component.productForm.get('slug');
      expect(slugControl?.value).toBe('test-product-name');
    }));

    it('should validate form fields correctly', () => {
      const form = component.productForm;
      
      // Test that invalid form shows errors when submitted
      component.onSubmit();
      
      expect(form.invalid).toBe(true);
      expect(productService.createProduct).not.toHaveBeenCalled();
    });

    it('should handle form state changes', () => {
      expect(component.loading).toBe(false);
      expect(component.productForm.valid).toBe(false);
      
      // Fill ALL required fields to make form valid
      component.productForm.patchValue({
        title: 'Valid Product Title',
        slug: 'valid-product-title',
        description: 'Valid description with enough length for validation',
        price: 99.99,
        sku: 'VALID123',
        brand: 1,
        shape: 1,
        genders: [1], // Array with at least one element as required
        material: 1,
        categories: [], // Can be empty
        lists: [], // Can be empty
        active: true,
        highlight: false,
        has_discount: false,
        discount_rate: 0,
        sizes: [],
        frontal_shape_size: '',
        rod_shape_size: '',
        lens_width: '',
        lens_height: '',
        bridge_size: ''
      });
      
      // Check if form is now valid
      if (!component.productForm.valid) {
        // Debug which fields are still invalid
        Object.keys(component.productForm.controls).forEach(key => {
          const control = component.productForm.get(key);
          if (control?.invalid) {
            console.log(`Field ${key} is invalid:`, control.errors);
          }
        });
      }
      
      expect(component.productForm.valid).toBe(true);
    });
  });
});