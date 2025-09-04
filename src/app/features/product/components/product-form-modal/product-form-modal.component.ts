import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { addIcons } from 'ionicons';
import { close, checkmark, add } from 'ionicons/icons';
import { ProductVariantsComponent } from '../product-variants/product-variants.component';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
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
    ImageUploadComponent,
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

  ngOnInit(): void {
    this.loadRelationData();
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
      frontal_shape_size: ['', [Validators.pattern(/^[0-9]+$/)]],
      rod_shape_size: ['', [Validators.pattern(/^[0-9]+$/)]],
      lens_width: ['', [Validators.pattern(/^[0-9]+$/)]],
      lens_height: ['', [Validators.pattern(/^[0-9]+$/)]],
      bridge_size: ['', [Validators.pattern(/^[0-9]+$/)]],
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
        categories: this.product.categories?.map((c: any) => c.id) || [],
        lists: this.product.lists?.map((l: any) => l.id) || [],
        brand: this.product.brand?.id,
        shape: this.product.shape?.id,
        genders: this.product.genders?.map((g: any) => g.id) || [],
        material: this.product.material?.id,
        style: this.product.style?.id,
        sizes: this.product.sizes?.map((s: any) => s.id) || [],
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
            colors: [variant.colors?.map((c: any) => c.id) || []],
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
        const productData = this.prepareProductData();

        let result;
        if (this.mode === 'edit' && this.product?.documentId) {
          result = await firstValueFrom(this.productService.updateProduct(this.product.documentId, productData));
          this.showToast('Producto actualizado correctamente', 'success');
        } else {
          result = await firstValueFrom(this.productService.createProduct(productData));
          this.showToast('Producto creado correctamente', 'success');
        }

        this.modalController.dismiss(result, 'success');
      } catch (error) {
        console.error('Error saving product:', error);
        this.showToast('Error al guardar el producto', 'danger');
      } finally {
        this.loading = false;
      }
    } else {
      this.markAllFieldsAsTouched();
      this.showToast('Por favor, complete todos los campos requeridos', 'warning');
    }
  }

  private prepareProductData(): any {
    const formValue = this.productForm.value;
    return {
      ...formValue,
      categories: formValue.categories?.map((id: any) => ({ id })),
      lists: formValue.lists?.map((id: any) => ({ id })),
      brand: formValue.brand ? { id: formValue.brand } : null,
      shape: formValue.shape ? { id: formValue.shape } : null,
      material: formValue.material ? { id: formValue.material } : null,
      style: formValue.style ? { id: formValue.style } : null,
      genders: formValue.genders?.map((id: any) => ({ id })),
      sizes: formValue.sizes?.map((id: any) => ({ id }))
    };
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

  onProductImagesSelected(images: { previewUrl: string; file: File }[]): void {
    console.log('Product images selected:', images);
    // Aquí puedes manejar las imágenes seleccionadas
    // Por ejemplo, guardarlas en una propiedad del componente para enviarlas al servidor
  }

  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  // Helper methods for categories
  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.title : '';
  }

  isCategorySelected(categoryId: number): boolean {
    const selectedCategories = this.productForm.get('categories')?.value || [];
    return selectedCategories.includes(categoryId);
  }

  toggleCategory(categoryId: number): void {
    const selectedCategories = this.productForm.get('categories')?.value || [];
    const index = selectedCategories.indexOf(categoryId);
    
    if (index > -1) {
      selectedCategories.splice(index, 1);
    } else {
      selectedCategories.push(categoryId);
    }
    
    this.productForm.get('categories')?.setValue([...selectedCategories]);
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
}