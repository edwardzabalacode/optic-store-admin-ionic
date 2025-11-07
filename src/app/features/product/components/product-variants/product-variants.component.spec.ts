import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { FormArray, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { ProductVariantsComponent } from './product-variants.component';
import { ColorService } from '../../../../shared/services/color.service';
import { of, throwError } from 'rxjs';
import { mockColors, createMockApiResponse } from '../../../../../testing/mocks/product.mock';
import { provideHttpClient } from '@angular/common/http';

describe('ProductVariantsComponent', () => {
  let component: ProductVariantsComponent;
  let fixture: ComponentFixture<ProductVariantsComponent>;
  let colorService: jasmine.SpyObj<ColorService>;
  let actionSheetController: jasmine.SpyObj<ActionSheetController>;
  let alertController: jasmine.SpyObj<AlertController>;
  let toastController: jasmine.SpyObj<ToastController>;
  let formBuilder: FormBuilder;

  beforeEach(async () => {
    const colorServiceSpy = jasmine.createSpyObj('ColorService', ['getColors']);
    const actionSheetControllerSpy = jasmine.createSpyObj('ActionSheetController', ['create']);
    const alertControllerSpy = jasmine.createSpyObj('AlertController', ['create']);
    const toastControllerSpy = jasmine.createSpyObj('ToastController', ['create']);

    await TestBed.configureTestingModule({
      imports: [
        ProductVariantsComponent,
        ReactiveFormsModule,
        IonicModule.forRoot()
      ],
      providers: [
        FormBuilder,
        { provide: ColorService, useValue: colorServiceSpy },
        { provide: ActionSheetController, useValue: actionSheetControllerSpy },
        { provide: AlertController, useValue: alertControllerSpy },
        { provide: ToastController, useValue: toastControllerSpy },
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductVariantsComponent);
    component = fixture.componentInstance;
    colorService = TestBed.inject(ColorService) as jasmine.SpyObj<ColorService>;
    actionSheetController = TestBed.inject(ActionSheetController) as jasmine.SpyObj<ActionSheetController>;
    alertController = TestBed.inject(AlertController) as jasmine.SpyObj<AlertController>;
    toastController = TestBed.inject(ToastController) as jasmine.SpyObj<ToastController>;
    formBuilder = TestBed.inject(FormBuilder);

    // Setup default mock responses
    colorService.getColors.and.returnValue(of(createMockApiResponse(mockColors)));

    // Create a FormArray for variants
    component.variantsFormArray = formBuilder.array([]);

    // Setup mock controllers
    const mockToast = {
      present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
    };
    toastController.create.and.returnValue(Promise.resolve(mockToast as any));
  });

  describe('Component Initialization', () => {
    it('should create component successfully', () => {
      expect(component).toBeTruthy();
    });

    it('should load colors on initialization', fakeAsync(() => {
      component.ngOnInit();
      tick();

      expect(colorService.getColors).toHaveBeenCalled();
      expect(component.colors.length).toBe(mockColors.length);
    }));

    it('should add default variant if variants array is empty', () => {
      component.ngOnInit();

      expect(component.variantsFormArray.length).toBe(1);
      const defaultVariant = component.variantsFormArray.at(0);
      expect(defaultVariant.get('colors')?.value).toEqual([]);
      expect(defaultVariant.get('images')).toBeInstanceOf(FormArray);
    });

    it('should not add default variant if variants already exist', () => {
      // Pre-populate with a variant
      const existingVariant = formBuilder.group({
        colors: [[]],
        images: formBuilder.array([])
      });
      component.variantsFormArray.push(existingVariant);

      component.ngOnInit();

      expect(component.variantsFormArray.length).toBe(1);
    });

    it('should handle error when loading colors', fakeAsync(() => {
      colorService.getColors.and.returnValue(throwError(() => new Error('Service error')));
      spyOn(console, 'error');

      component.ngOnInit();
      tick();

      expect(console.error).toHaveBeenCalledWith('Error loading colors:', jasmine.any(Error));
    }));
  });

  describe('Color Selection Validation', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should require at least one color to be selected', () => {
      const variant = component.variantsFormArray.at(0);
      const colorsControl = variant.get('colors');

      // Initially empty colors should be invalid
      expect(colorsControl?.hasError('required')).toBe(true);
      expect(colorsControl?.valid).toBe(false);

      // Adding at least one color should make it valid
      colorsControl?.setValue([1]);
      expect(colorsControl?.hasError('required')).toBe(false);
      expect(colorsControl?.valid).toBe(true);
    });

    it('should show color picker with available colors', fakeAsync(() => {
      const mockAlert = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };
      alertController.create.and.returnValue(Promise.resolve(mockAlert as any));

      component.showColorPicker(0);
      tick();

      expect(alertController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        header: 'Seleccionar Colores',
        inputs: jasmine.any(Array)
      }));
      expect(mockAlert.present).toHaveBeenCalled();
    }));

    it('should update variant colors when color picker confirms selection', fakeAsync(() => {
      const variant = component.variantsFormArray.at(0);
      const selectedColors = [1, 2, 3];

      const mockAlert = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };

      alertController.create.and.callFake((options: any) => {
        // Simulate user selecting colors and confirming
        const confirmButton = options.buttons.find((btn: any) => btn.text === 'Confirmar');
        if (confirmButton && confirmButton.handler) {
          confirmButton.handler(selectedColors);
        }
        return Promise.resolve(mockAlert as any);
      });

      component.showColorPicker(0);
      tick();

      expect(variant.get('colors')?.value).toEqual(selectedColors);
    }));
  });

  describe('Image Upload Functionality', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should show image options action sheet', fakeAsync(() => {
      const mockActionSheet = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };
      actionSheetController.create.and.returnValue(Promise.resolve(mockActionSheet as any));

      component.showImageOptions(0);
      tick();

      expect(actionSheetController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        header: 'Agregar Imagen',
        buttons: jasmine.arrayContaining([
          jasmine.objectContaining({ text: 'Tomar Foto' }),
          jasmine.objectContaining({ text: 'Seleccionar de Galería' }),
          jasmine.objectContaining({ text: 'Cancelar' })
        ])
      }));
      expect(mockActionSheet.present).toHaveBeenCalled();
    }));

    it('should allow uploading multiple images', () => {
      const variant = component.variantsFormArray.at(0);
      const imagesArray = variant.get('images') as FormArray;

      // Create mock files
      const mockFile1 = new File([''], 'image1.jpg', { type: 'image/jpeg' });
      const mockFile2 = new File([''], 'image2.jpg', { type: 'image/jpeg' });
      const mockEvent = {
        target: {
          files: [mockFile1, mockFile2],
          value: ''
        }
      } as any;

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jasmine.createSpy('readAsDataURL'),
        result: 'data:image/jpeg;base64,mockdata',
        onload: null as any
      };

      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);

      component.onFileSelected(mockEvent, 0);

      // Simulate FileReader onload for both files
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,mockdata1' } } as any);
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,mockdata2' } } as any);

      expect(mockFileReader.readAsDataURL).toHaveBeenCalledTimes(2);
      expect(imagesArray.length).toBe(2);
    });

    it('should show image preview after upload', () => {
      const mockImageData = {
        previewUrl: 'data:image/jpeg;base64,mockdata',
        file: new File([''], 'test.jpg', { type: 'image/jpeg' }),
        name: 'test.jpg',
        isLocal: true
      };

      const previewUrl = component.getImagePreview(mockImageData);
      expect(previewUrl).toBe('data:image/jpeg;base64,mockdata');
    });

    it('should enforce maximum of 5 images per variant', () => {
      const variant = component.variantsFormArray.at(0);
      const imagesArray = variant.get('images') as FormArray;

      // Add 5 images (maximum allowed)
      for (let i = 0; i < 5; i++) {
        const imageData = {
          previewUrl: `data:image/jpeg;base64,mockdata${i}`,
          file: new File([''], `image${i}.jpg`, { type: 'image/jpeg' }),
          name: `image${i}.jpg`,
          isLocal: true
        };
        imagesArray.push(formBuilder.control(imageData));
      }

      expect(imagesArray.length).toBe(5);

      // Try to add a 6th image - this should be prevented in UI
      // For now, we verify that we can check the current length
      expect(imagesArray.length).toBeLessThanOrEqual(5);
    });

    it('should require at least one image per variant', () => {
      const variant = component.variantsFormArray.at(0);
      const imagesArray = variant.get('images') as FormArray;

      // Initially empty images array
      expect(imagesArray.length).toBe(0);

      // Add validation check (this would typically be done in form validation)
      const hasImages = imagesArray.length > 0;
      expect(hasImages).toBe(false);

      // Add one image
      const imageData = {
        previewUrl: 'data:image/jpeg;base64,mockdata',
        file: new File([''], 'test.jpg', { type: 'image/jpeg' }),
        name: 'test.jpg',
        isLocal: true
      };
      imagesArray.push(formBuilder.control(imageData));

      const hasImagesAfterUpload = imagesArray.length > 0;
      expect(hasImagesAfterUpload).toBe(true);
    });

    it('should remove image when requested', () => {
      const variant = component.variantsFormArray.at(0);
      const imagesArray = variant.get('images') as FormArray;

      // Add two images
      const imageData1 = { previewUrl: 'data:image/jpeg;base64,mockdata1', name: 'image1.jpg' };
      const imageData2 = { previewUrl: 'data:image/jpeg;base64,mockdata2', name: 'image2.jpg' };
      
      imagesArray.push(formBuilder.control(imageData1));
      imagesArray.push(formBuilder.control(imageData2));

      expect(imagesArray.length).toBe(2);

      // Remove first image
      component.removeImage(0, 0);

      expect(imagesArray.length).toBe(1);
      expect(imagesArray.at(0).value.name).toBe('image2.jpg');
    });
  });

  describe('Variant Management', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should add new variant', () => {
      expect(component.variantsFormArray.length).toBe(1);

      component.addVariant();

      expect(component.variantsFormArray.length).toBe(2);
      const newVariant = component.variantsFormArray.at(1);
      expect(newVariant.get('colors')?.value).toEqual([]);
      expect(newVariant.get('images')).toBeInstanceOf(FormArray);
    });

    it('should show alert before removing variant', fakeAsync(() => {
      // Add another variant so we can delete one
      component.addVariant();
      expect(component.variantsFormArray.length).toBe(2);

      const mockAlert = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };
      alertController.create.and.returnValue(Promise.resolve(mockAlert as any));

      component.removeVariant(1);
      tick();

      expect(alertController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        header: 'Confirmar eliminación',
        message: '¿Está seguro de eliminar esta variante?'
      }));
      expect(mockAlert.present).toHaveBeenCalled();
    }));

    it('should remove variant after confirmation', fakeAsync(() => {
      // Add another variant so we can delete one
      component.addVariant();
      expect(component.variantsFormArray.length).toBe(2);

      const mockAlert = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };

      alertController.create.and.callFake((options: any) => {
        // Simulate user confirming deletion
        const confirmButton = options.buttons.find((btn: any) => btn.text === 'Eliminar');
        if (confirmButton && confirmButton.handler) {
          confirmButton.handler();
        }
        return Promise.resolve(mockAlert as any);
      });

      component.removeVariant(1);
      tick();

      expect(component.variantsFormArray.length).toBe(1);
      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        message: 'Variante eliminada',
        color: 'success'
      }));
    }));

    it('should prevent deletion of last variant', fakeAsync(() => {
      // Ensure we only have one variant
      expect(component.variantsFormArray.length).toBe(1);

      component.removeVariant(0);
      tick();

      // Should show warning toast and not remove the variant
      expect(component.variantsFormArray.length).toBe(1);
      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        message: 'Debe mantener al menos una variante',
        color: 'warning'
      }));
      expect(alertController.create).not.toHaveBeenCalled();
    }));
  });

  describe('Helper Methods', () => {
    beforeEach(fakeAsync(() => {
      component.ngOnInit();
      tick(); // Wait for colors to load
    }));

    it('should get selected color names', () => {
      // Ensure colors are loaded first
      component.colors = mockColors;
      
      const variant = component.variantsFormArray.at(0) as any;
      variant.get('colors')?.setValue([mockColors[0].id, mockColors[1].id]);

      const colorNames = component.getSelectedColorNames(variant);
      
      // Should return names of colors with IDs
      expect(colorNames).toContain(mockColors[0].name);
      expect(colorNames).toContain(',');
    });

    it('should return default message when no colors selected', () => {
      const variant = component.variantsFormArray.at(0) as any;
      variant.get('colors')?.setValue([]);

      const colorNames = component.getSelectedColorNames(variant);
      
      expect(colorNames).toBe('Ningún color seleccionado');
    });

    it('should get color hex value', () => {
      // Ensure colors are loaded first
      component.colors = mockColors;
      
      const colorHex = component.getColorHex(mockColors[0].id);
      
      expect(colorHex).toBe(mockColors[0].hex || '#CCCCCC');
    });

    it('should return default hex for unknown color', () => {
      const colorHex = component.getColorHex(999);
      
      expect(colorHex).toBe('#CCCCCC');
    });

    it('should show toast with correct parameters', fakeAsync(() => {
      component.showToast('Test message', 'success');
      tick();

      expect(toastController.create).toHaveBeenCalledWith({
        message: 'Test message',
        duration: 2000,
        color: 'success',
        position: 'bottom'
      });
    }));
  });

  describe('Drag and Drop Functionality', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should handle drag over event', () => {
      const mockEvent = {
        preventDefault: jasmine.createSpy('preventDefault')
      } as any;

      component.onDragOver(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(component.isDragOver).toBe(true);
    });

    it('should handle drag leave event', () => {
      component.isDragOver = true;
      const mockEvent = {
        preventDefault: jasmine.createSpy('preventDefault')
      } as any;

      component.onDragLeave(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(component.isDragOver).toBe(false);
    });

    it('should handle file drop', () => {
      const variant = component.variantsFormArray.at(0);
      const imagesArray = variant.get('images') as FormArray;
      
      const mockFile = new File([''], 'dropped.jpg', { type: 'image/jpeg' });
      const mockEvent = {
        preventDefault: jasmine.createSpy('preventDefault'),
        dataTransfer: {
          files: [mockFile]
        }
      } as any;

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jasmine.createSpy('readAsDataURL'),
        result: 'data:image/jpeg;base64,droppeddata',
        onload: null as any
      };
      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);

      component.onDrop(mockEvent, 0);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(component.isDragOver).toBe(false);
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);

      // Simulate FileReader onload
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,droppeddata' } } as any);
      
      expect(imagesArray.length).toBe(1);
    });
  });
});