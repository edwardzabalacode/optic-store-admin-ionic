import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { addIcons } from 'ionicons';
import { close, checkmark, add } from 'ionicons/icons';
import { ProductVariantsComponent } from '../product-variants/product-variants.component';
import { UiInputComponent } from '../../../../shared/components/ui-input/ui-input.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { ProductService } from '../../../../shared/services/product.service';
import { Product } from '../../../../shared/models/product.interface';
import { CategoryService } from '../../../../shared/services/category.service';
import { BrandService } from '../../../../shared/services/brand.service';
import { ShapeService } from '../../../../shared/services/shape.service';
import { MaterialService } from '../../../../shared/services/material.service';
import { LensStyleService } from '../../../../shared/services/lens-style.service';
import { GenderService } from '../../../../shared/services/gender.service';
import { SizeService } from '../../../../shared/services/size.service';
import { GoodListService } from '../../../../shared/services/good-list.service';
import { Category } from '../../../../shared/models/category.interface';
import { Brand } from '../../../../shared/models/brand.interface';
import { Shape } from '../../../../shared/models/shape.interface';
import { Material } from '../../../../shared/models/material.interface';
import { Gender } from '../../../../shared/models/gender.interface';
import { LensStyle } from '../../../../shared/models/lens-style.interface';
import { Size } from '../../../../shared/models/size.interface';
import { GoodList } from '../../../../shared/models/good-list.interface';

@Component({
  selector: 'app-product-form-modal',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProductVariantsComponent,
    UiInputComponent,
    UiButtonComponent
  ],
  templateUrl: './product-form-modal.component.html',
  styleUrl: './product-form-modal.component.scss'
})
export class ProductFormModalComponent implements OnInit {
  @Input() product?: Product;
  @Input() mode: 'create' | 'edit' = 'create';

  productForm: FormGroup;
  loading = false;
  
  // Data for dropdowns
  categories: Category[] = [];
  goodLists: GoodList[] = [];
  brands: Brand[] = [];
  shapes: Shape[] = [];
  materials: Material[] = [];
  genders: Gender[] = [];
  lensStyles: LensStyle[] = [];
  sizes: Size[] = [];


  constructor(
    private fb: FormBuilder,
    private modalController: ModalController,
    private toastController: ToastController,
    private productService: ProductService,
    private categoryService: CategoryService,
    private goodListService: GoodListService,
    private brandService: BrandService,
    private shapeService: ShapeService,
    private materialService: MaterialService,
    private lensStyleService: LensStyleService,
    private genderService: GenderService,
    private sizeService: SizeService
  ) {
    addIcons({ close, checkmark, add });
    this.productForm = this.createForm();
  }

  async ngOnInit(): Promise<void> {
    await this.loadRelationData();
    this.setupFormValueChanges();

    if (this.mode === 'edit' && this.product) {
      this.loadProductData();
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      slug: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: [0, [Validators.required, Validators.min(0)]],
      sku: ['', [Validators.required]],
      active: [true],
      highlight: [false],
      has_discount: [false],
      discount_rate: [0, [Validators.min(0), Validators.max(100)]],
      categories: [[]],
      lists: [[]],
      brand: [null, Validators.required],
      shape: [null, Validators.required],
      genders: [[], Validators.required],
      material: [null, Validators.required],
      style: [null],
      sizes: [[]],
      frontal_shape_size: [''],
      rod_shape_size: [''],
      lens_width: [''],
      lens_height: [''],
      bridge_size: [''],
      product_variants: this.fb.array([])
    });
  }

  private setupFormValueChanges(): void {
    // Auto-generate slug from title
    this.productForm.get('title')?.valueChanges.subscribe(title => {
      if (title) {
        const slug = this.generateSlug(title);
        this.productForm.get('slug')?.setValue(slug, { emitEvent: false });
      }
    });
  }

  private loadProductData(): void {
    if (this.product) {
      // Debug: Log product data to see what's coming from backend
      console.log('🔍 Product data:', this.product);
      console.log('📏 Sizes:', this.product.sizes);

      // Helper function to normalize IDs (convert to number if possible, otherwise keep as-is)
      const normalizeId = (value: any): number | null => {
        if (value === null || value === undefined) return null;
        const numValue = typeof value === 'number' ? value : parseInt(value, 10);
        return isNaN(numValue) ? null : numValue;
      };

      const sizesIds = this.product.sizes?.map((s: any) => normalizeId(s.id)).filter((id: any) => id !== null) || [];
      console.log('📦 Sizes IDs to set:', sizesIds);

      this.productForm.patchValue({
        title: this.product.title,
        slug: this.product.slug,
        description: this.product.description,
        price: this.product.price,
        sku: this.product.sku,
        active: this.product.active,
        highlight: this.product.highlight,
        has_discount: this.product.has_discount,
        discount_rate: this.product.discount_rate || 0,
        categories: this.product.categories?.map((c: any) => normalizeId(c.id)).filter((id: any) => id !== null) || [],
        lists: this.product.lists?.map((l: any) => normalizeId(l.id)).filter((id: any) => id !== null) || [],
        brand: normalizeId(this.product.brand?.id),
        shape: normalizeId(this.product.shape?.id),
        genders: this.product.genders?.map((g: any) => normalizeId(g.id)).filter((id: any) => id !== null) || [],
        material: normalizeId(this.product.material?.id),
        style: normalizeId(this.product.style?.id),
        sizes: sizesIds,
        frontal_shape_size: this.product.frontal_shape_size || '',
        rod_shape_size: this.product.rod_shape_size || '',
        lens_width: this.product.lens_width || '',
        lens_height: this.product.lens_height || '',
        bridge_size: this.product.bridge_size || ''
      });

      // Load product variants if they exist
      if (this.product.product_variants && this.product.product_variants.length > 0) {
        const variantsArray = this.variantsFormArray;
        // Clear existing variants
        while (variantsArray.length !== 0) {
          variantsArray.removeAt(0);
        }

        // Add product variants to the form
        this.product.product_variants.forEach((variant: any) => {
          const variantGroup = this.fb.group({
            id: [variant.id || null],
            colors: [variant.colors?.map((c: any) => normalizeId(c.id)).filter((id: any) => id !== null) || []],
            images: this.fb.array(variant.images ? variant.images.map((img: any) => this.fb.control(img)) : []),
            documentId: [variant.documentId || null]
          });
          variantsArray.push(variantGroup);
        });
      }
    }
  }

  private async loadRelationData(): Promise<void> {
    this.loading = true;

    try {
      const [categories, goodLists, brands, shapes, materials, genders, lensStyles, sizes] = await Promise.all([
        firstValueFrom(this.categoryService.getCategories()),
        firstValueFrom(this.goodListService.getGoodLists()),
        firstValueFrom(this.brandService.getBrands()),
        firstValueFrom(this.shapeService.getShapes()),
        firstValueFrom(this.materialService.getMaterials()),
        firstValueFrom(this.genderService.getGenders()),
        firstValueFrom(this.lensStyleService.getLensStyles()),
        firstValueFrom(this.sizeService.getSizes())
      ]);

      this.categories = categories || [];
      this.goodLists = goodLists || [];
      this.brands = brands || [];
      this.shapes = shapes || [];
      this.materials = materials || [];
      this.genders = genders || [];
      this.lensStyles = lensStyles || [];
      this.sizes = sizes || [];

      console.log('📋 Available sizes from server:', this.sizes);

    } catch (error) {
      console.error('Error loading relation data:', error);
      this.showToast('Error al cargar datos del formulario', 'danger');
    } finally {
      this.loading = false;
    }
  }

  async onSubmit(): Promise<void> {
    if (this.productForm.valid) {
      this.loading = true;

      try {
        const formValue = this.productForm.value;
        const variants = formValue.product_variants || [];

        // 1. Prepare product data WITHOUT variants
        const productData = await this.prepareProductDataWithUploads();

        let result;
        if (this.mode === 'edit' && this.product?.documentId) {
          // Update existing product
          result = await firstValueFrom(this.productService.updateProduct(this.product.documentId, productData));
          
          // Update variants separately (like original project lines 424-463)
          await this.processVariantsAfterProductUpdate(variants, this.product.documentId);
          
          this.showToast('Producto actualizado correctamente', 'success');
        } else {
          // 2. Create product first (like original project line 477)
          result = await firstValueFrom(this.productService.createProduct(productData));
          
          // Get product ID from response
          let productId: string | number | undefined = undefined;
          if (result.data && typeof result.data === 'object') {
            if ('id' in result.data) {
              productId = (result.data as any).id;
            } else if (Array.isArray(result.data) && result.data[0]?.id) {
              productId = result.data[0].id;
            }
          }

          if (!productId) {
            throw new Error('No se pudo obtener el ID del producto');
          }

          // 3. Create variants separately (like original project lines 512-529)
          await this.processVariantsAfterProductCreation(variants, productId);
          
          this.showToast('Producto creado correctamente', 'success');
        }

        this.modalController.dismiss(result, 'success');
      } catch (error: any) {
        console.error('Error saving product:', error);

        // Obtener mensaje de error específico
        let errorMessage = 'Error al guardar el producto';

        if (error?.error?.message) {
          errorMessage = error.error.message;
        } else if (error?.error?.error?.message) {
          errorMessage = error.error.error.message;
        } else if (error?.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }

        // Mensajes de error más específicos según el tipo
        if (errorMessage.includes('duplicate') || errorMessage.includes('unique')) {
          errorMessage = 'Ya existe un producto con este SKU o nombre';
        } else if (errorMessage.includes('required')) {
          errorMessage = 'Faltan campos obligatorios por completar';
        } else if (errorMessage.includes('network') || errorMessage.includes('connection')) {
          errorMessage = 'Error de conexión. Verifique su internet';
        } else if (errorMessage.includes('unauthorized') || errorMessage.includes('403')) {
          errorMessage = 'No tiene permisos para realizar esta acción';
        }

        this.showToast(errorMessage, 'danger');
      } finally {
        this.loading = false;
      }
    } else {
      this.markAllFieldsAsTouched();
      this.showToast('Por favor, complete todos los campos requeridos', 'warning');
    }
  }

  private async prepareProductDataWithUploads(): Promise<any> {
    const formValue = this.productForm.value;
    
    // Prepare product data WITHOUT variants (like original project)
    const productData = {
      ...formValue,
      // Transform relations to simple IDs (like original project lines 384-392)
      categories: formValue.categories?.map((id: any) => typeof id === 'object' ? id.id : id),
      lists: formValue.lists?.map((id: any) => typeof id === 'object' ? id.id : id),
      brand: typeof formValue.brand === 'object' ? formValue.brand?.id : formValue.brand,
      shape: typeof formValue.shape === 'object' ? formValue.shape?.id : formValue.shape,
      material: typeof formValue.material === 'object' ? formValue.material?.id : formValue.material,
      style: typeof formValue.style === 'object' ? formValue.style?.id : formValue.style,
      genders: formValue.genders?.map((id: any) => typeof id === 'object' ? id.id : id),
      sizes: formValue.sizes?.map((id: any) => typeof id === 'object' ? id.id : id)
    };

    // Remove variants from product data - we'll create them separately
    delete productData.product_variants;
    
    return productData;
  }

  // Process variants after product creation (like original project lines 512-529)
  private async processVariantsAfterProductCreation(variants: any[], productId: string | number): Promise<void> {
    if (variants && Array.isArray(variants)) {
      for (const variant of variants) {
        if (!variant) continue;
        
        // Upload images and get IDs (like original project lines 515-523)
        if (variant.images && Array.isArray(variant.images) && variant.images.length > 0) {
          const newImages = variant.images.filter((img: any) => img.isLocal && img.file);
          if (newImages.length > 0) {
            variant.images = await this.uploadImagesAndGetIds(newImages);
          } else {
            variant.images = variant.images.map((img: any) => img.id);
          }
        }
        
        // Associate with product (like original project line 525)
        variant.product = productId;
        
        // Transform colors to IDs (like original project line 527)
        variant.colors = variant.colors?.map((id: any) => typeof id === 'object' ? id.id : id);
        
        // Create variant (like original project line 528)
        await firstValueFrom(this.productService.createProductVariant(variant));
      }
    }
  }

  // Process variants after product update (like original project lines 424-463)
  private async processVariantsAfterProductUpdate(variants: any[], productId: string): Promise<void> {
    if (variants && Array.isArray(variants)) {
      for (const variant of variants) {
        if (!variant) continue;
        
        // Upload images and get IDs (like original project lines 428-443)
        if (variant.images && Array.isArray(variant.images) && variant.images.length > 0) {
          const newImages = variant.images.filter((img: any) => img.isLocal && img.file);
          if (newImages.length > 0) {
            const uploadedImageIds = await this.uploadImagesAndGetIds(newImages);
            const existingImageIds = variant.images
              .filter((img: any) => !img.isLocal && img.id)
              .map((img: any) => img.id);
            variant.images = [...existingImageIds, ...uploadedImageIds];
          } else {
            variant.images = variant.images.map((img: any) => img.id);
          }
        }
        
        // Associate with product (like original project line 446)
        variant.product = productId;
        
        // Transform colors to IDs (like original project line 449)
        variant.colors = variant.colors?.map((id: any) => typeof id === 'object' ? id.id : id);
        
        // Update or create variant (like original project lines 452-461)
        if (variant.documentId) {
          const variantToUpdate = { ...variant };
          delete variantToUpdate.id;
          delete variantToUpdate.documentId;
          await firstValueFrom(this.productService.updateProductVariant(variant.documentId, variantToUpdate));
        } else {
          await firstValueFrom(this.productService.createProductVariant(variant));
        }
      }
    }
  }

  // Upload images and get IDs (like original project lines 547-557)
  private async uploadImagesAndGetIds(images: any[]): Promise<number[]> {
    const ids: number[] = [];
    for (const img of images) {
      const formData = new FormData();
      formData.append('files', img.file);
      const response = await firstValueFrom(this.productService.uploadImage(formData));
      if (response && response.length > 0) {
        ids.push(response[0].id);
      }
    }
    return ids;
  }

  private markAllFieldsAsTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
  }

  async dismiss(): Promise<void> {
    this.modalController.dismiss(null, 'cancel');
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  get modalTitle(): string {
    return this.isEditMode ? 'Editar Producto' : 'Crear Producto';
  }

  get variantsFormArray(): FormArray {
    return this.productForm.get('product_variants') as FormArray;
  }

  // Form control getters
  get titleControl(): FormControl {
    return this.productForm.get('title') as FormControl;
  }

  get slugControl(): FormControl {
    return this.productForm.get('slug') as FormControl;
  }

  get priceControl(): FormControl {
    return this.productForm.get('price') as FormControl;
  }

  get skuControl(): FormControl {
    return this.productForm.get('sku') as FormControl;
  }

  get frontalShapeSizeControl(): FormControl {
    return this.productForm.get('frontal_shape_size') as FormControl;
  }

  get rodShapeSizeControl(): FormControl {
    return this.productForm.get('rod_shape_size') as FormControl;
  }

  get lensWidthControl(): FormControl {
    return this.productForm.get('lens_width') as FormControl;
  }

  get lensHeightControl(): FormControl {
    return this.productForm.get('lens_height') as FormControl;
  }

  get bridgeSizeControl(): FormControl {
    return this.productForm.get('bridge_size') as FormControl;
  }

  get discountRateControl(): FormControl {
    return this.productForm.get('discount_rate') as FormControl;
  }

  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }


  getFieldErrorMessage(fieldName: string): string | undefined {
    const control = this.productForm.get(fieldName);
    if (!control || !control.invalid || !(control.dirty || control.touched)) {
      return undefined;
    }

    const errors: { [key: string]: { [key: string]: string } } = {
      title: {
        required: 'El título es requerido',
        minlength: 'El título debe tener al menos 3 caracteres'
      },
      slug: {
        required: 'El slug es requerido'
      },
      description: {
        required: 'La descripción es requerida',
        minlength: 'La descripción debe tener al menos 10 caracteres'
      },
      price: {
        required: 'El precio es requerido',
        min: 'El precio debe ser mayor a 0'
      },
      sku: {
        required: 'El SKU es requerido'
      },
      brand: {
        required: 'La marca es requerida'
      },
      shape: {
        required: 'La forma es requerida'
      },
      material: {
        required: 'El material es requerido'
      },
      genders: {
        required: 'Debe seleccionar al menos un género'
      },
      discount_rate: {
        min: 'El descuento no puede ser menor a 0',
        max: 'El descuento no puede ser mayor a 100'
      },
      frontal_shape_size: {
        pattern: 'Solo se permiten números'
      },
      rod_shape_size: {
        pattern: 'Solo se permiten números'
      },
      lens_width: {
        pattern: 'Solo se permiten números'
      },
      lens_height: {
        pattern: 'Solo se permiten números'
      },
      bridge_size: {
        pattern: 'Solo se permiten números'
      }
    };

    const fieldErrors = errors[fieldName];
    if (fieldErrors && control.errors) {
      for (const errorType in control.errors) {
        if (fieldErrors[errorType]) {
          return fieldErrors[errorType];
        }
      }
    }

    return 'Campo inválido';
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  // Compare function for ion-select to handle both number and string IDs
  compareWith = (o1: any, o2: any): boolean => {
    if (o1 === null || o1 === undefined || o2 === null || o2 === undefined) {
      return o1 === o2;
    }
    // Convert both to numbers for comparison
    const v1 = typeof o1 === 'number' ? o1 : parseInt(o1, 10);
    const v2 = typeof o2 === 'number' ? o2 : parseInt(o2, 10);
    return v1 === v2;
  };

}