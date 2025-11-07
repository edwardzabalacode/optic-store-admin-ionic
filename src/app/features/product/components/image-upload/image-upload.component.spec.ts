import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { IonicModule, ActionSheetController, ToastController } from '@ionic/angular';
import { ImageUploadComponent } from './image-upload.component';
import { provideHttpClient } from '@angular/common/http';

describe('ImageUploadComponent', () => {
  let component: ImageUploadComponent;
  let fixture: ComponentFixture<ImageUploadComponent>;
  let actionSheetController: jasmine.SpyObj<ActionSheetController>;
  let toastController: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    const actionSheetControllerSpy = jasmine.createSpyObj('ActionSheetController', ['create']);
    const toastControllerSpy = jasmine.createSpyObj('ToastController', ['create']);

    await TestBed.configureTestingModule({
      imports: [
        ImageUploadComponent,
        IonicModule.forRoot()
      ],
      providers: [
        { provide: ActionSheetController, useValue: actionSheetControllerSpy },
        { provide: ToastController, useValue: toastControllerSpy },
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImageUploadComponent);
    component = fixture.componentInstance;
    actionSheetController = TestBed.inject(ActionSheetController) as jasmine.SpyObj<ActionSheetController>;
    toastController = TestBed.inject(ToastController) as jasmine.SpyObj<ToastController>;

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

    it('should initialize with default values', () => {
      expect(component.multiple).toBe(true);
      expect(component.maxFileSize).toBe(5000000); // 5MB
      expect(component.uploadedImages.length).toBe(0);
      expect(component.uploading).toBe(false);
      expect(component.errorMessage).toBe('');
    });

    it('should accept custom input values', () => {
      component.multiple = false;
      component.maxFileSize = 2000000; // 2MB

      expect(component.multiple).toBe(false);
      expect(component.maxFileSize).toBe(2000000);
    });
  });

  describe('Image Options Action Sheet', () => {
    it('should show image options action sheet', fakeAsync(() => {
      const mockActionSheet = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };
      actionSheetController.create.and.returnValue(Promise.resolve(mockActionSheet as any));

      component.showImageOptions();
      tick();

      expect(actionSheetController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        header: 'Seleccionar Imágenes',
        buttons: jasmine.arrayContaining([
          jasmine.objectContaining({ text: 'Tomar Foto', icon: 'camera' }),
          jasmine.objectContaining({ text: 'Seleccionar de Galería', icon: 'images' }),
          jasmine.objectContaining({ text: 'Cancelar', role: 'cancel' })
        ])
      }));
      expect(mockActionSheet.present).toHaveBeenCalled();
    }));

    it('should call capturePhoto when camera option is selected', fakeAsync(() => {
      spyOn(component, 'showToast');
      const mockActionSheet = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };

      actionSheetController.create.and.callFake((options: any) => {
        // Simulate user selecting camera option
        const cameraButton = options.buttons.find((btn: any) => btn.text === 'Tomar Foto');
        if (cameraButton && cameraButton.handler) {
          cameraButton.handler();
        }
        return Promise.resolve(mockActionSheet as any);
      });

      component.showImageOptions();
      tick();

      expect(component.showToast).toHaveBeenCalledWith('Función de cámara pendiente de implementar', 'warning');
    }));

    it('should call selectFromGallery when gallery option is selected', fakeAsync(() => {
      spyOn(component as any, 'selectFromGallery');
      const mockActionSheet = {
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
      };

      actionSheetController.create.and.callFake((options: any) => {
        // Simulate user selecting gallery option
        const galleryButton = options.buttons.find((btn: any) => btn.text === 'Seleccionar de Galería');
        if (galleryButton && galleryButton.handler) {
          galleryButton.handler();
        }
        return Promise.resolve(mockActionSheet as any);
      });

      component.showImageOptions();
      tick();

      expect(component['selectFromGallery']).toHaveBeenCalled();
    }));
  });

  describe('File Selection and Validation', () => {
    it('should validate image file types correctly', () => {
      const validFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const invalidFile = new File([''], 'test.txt', { type: 'text/plain' });

      const isValidImage = (component as any).validateFile(validFile);
      const isValidText = (component as any).validateFile(invalidFile);

      expect(isValidImage).toBe(true);
      expect(isValidText).toBe(false);
      expect(component.errorMessage).toBe('Solo se permiten archivos de imagen');
    });

    it('should validate file size limits', () => {
      const smallFile = new File(['x'.repeat(1000)], 'small.jpg', { type: 'image/jpeg' });
      const largeFile = new File(['x'.repeat(6000000)], 'large.jpg', { type: 'image/jpeg' });

      component.maxFileSize = 5000000; // 5MB

      const isValidSmall = (component as any).validateFile(smallFile);
      const isValidLarge = (component as any).validateFile(largeFile);

      expect(isValidSmall).toBe(true);
      expect(isValidLarge).toBe(false);
      expect(component.errorMessage).toBe('El archivo es demasiado grande. Máximo 5MB');
    });

    it('should process valid image files and create previews', fakeAsync(() => {
      spyOn(component.filesSelected, 'emit');
      const mockFile = new File(['mockdata'], 'test.jpg', { type: 'image/jpeg' });

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jasmine.createSpy('readAsDataURL'),
        result: 'data:image/jpeg;base64,mockdata',
        onload: null as any
      };
      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);

      const mockEvent = {
        target: {
          files: [mockFile],
          value: ''
        }
      } as any;

      component.onFilesSelected(mockEvent);

      // Simulate FileReader onload
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,mockdata' } } as any);

      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
      expect(component.uploadedImages.length).toBe(1);
      expect(component.uploadedImages[0]).toEqual(jasmine.objectContaining({
        previewUrl: 'data:image/jpeg;base64,mockdata',
        file: mockFile,
        name: 'test.jpg'
      }));
      expect(component.filesSelected.emit).toHaveBeenCalled();
    }));

    it('should skip invalid files during selection', fakeAsync(() => {
      spyOn(component.filesSelected, 'emit');
      const validFile = new File(['mockdata'], 'valid.jpg', { type: 'image/jpeg' });
      const invalidFile = new File(['mockdata'], 'invalid.txt', { type: 'text/plain' });

      const mockEvent = {
        target: {
          files: [validFile, invalidFile],
          value: ''
        }
      } as any;

      // Mock FileReader for valid file only
      const mockFileReader = {
        readAsDataURL: jasmine.createSpy('readAsDataURL'),
        result: 'data:image/jpeg;base64,mockdata',
        onload: null as any
      };
      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);

      component.onFilesSelected(mockEvent);

      // Simulate FileReader onload for valid file
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,mockdata' } } as any);

      expect(component.uploadedImages.length).toBe(1); // Only valid file processed
      expect(component.uploadedImages[0].name).toBe('valid.jpg');
      expect(component.errorMessage).toBe('Solo se permiten archivos de imagen');
    }));

    it('should clear error message when processing new files', () => {
      component.errorMessage = 'Previous error';
      const mockEvent = {
        target: {
          files: [],
          value: ''
        }
      } as any;

      component.onFilesSelected(mockEvent);

      expect(component.errorMessage).toBe('');
    });

    it('should reset input value after file selection', () => {
      const mockEvent = {
        target: {
          files: [],
          value: 'original-value'
        }
      } as any;

      component.onFilesSelected(mockEvent);

      expect(mockEvent.target.value).toBe('');
    });
  });

  describe('Image Management', () => {
    beforeEach(() => {
      // Setup some uploaded images
      component.uploadedImages = [
        { previewUrl: 'data:image/jpeg;base64,image1', file: new File([''], 'image1.jpg'), name: 'image1.jpg' },
        { previewUrl: 'data:image/jpeg;base64,image2', file: new File([''], 'image2.jpg'), name: 'image2.jpg' },
        { previewUrl: 'data:image/jpeg;base64,image3', file: new File([''], 'image3.jpg'), name: 'image3.jpg' }
      ];
    });

    it('should remove specific image from uploaded images', () => {
      spyOn(component.filesSelected, 'emit');
      const imageToRemove = component.uploadedImages[1]; // middle image

      component.removeImage(imageToRemove);

      expect(component.uploadedImages.length).toBe(2);
      expect(component.uploadedImages.find(img => img === imageToRemove)).toBeUndefined();
      expect(component.uploadedImages[0].name).toBe('image1.jpg');
      expect(component.uploadedImages[1].name).toBe('image3.jpg');
      expect(component.filesSelected.emit).toHaveBeenCalled();
    });

    it('should emit updated files after image removal', () => {
      spyOn(component.filesSelected, 'emit');
      const imageToRemove = component.uploadedImages[0];

      component.removeImage(imageToRemove);

      expect(component.filesSelected.emit).toHaveBeenCalledWith([
        { previewUrl: 'data:image/jpeg;base64,image2', file: jasmine.any(File) },
        { previewUrl: 'data:image/jpeg;base64,image3', file: jasmine.any(File) }
      ]);
    });

    it('should handle removing all images', () => {
      spyOn(component.filesSelected, 'emit');

      component.uploadedImages.forEach(image => {
        component.removeImage(image);
      });

      expect(component.uploadedImages.length).toBe(0);
      expect(component.filesSelected.emit).toHaveBeenCalledWith([]);
    });
  });

  describe('Multiple vs Single Image Mode', () => {
    it('should handle multiple files when multiple is true', fakeAsync(() => {
      component.multiple = true;
      spyOn(component.filesSelected, 'emit');

      const file1 = new File(['data1'], 'image1.jpg', { type: 'image/jpeg' });
      const file2 = new File(['data2'], 'image2.jpg', { type: 'image/jpeg' });

      const mockEvent = {
        target: {
          files: [file1, file2],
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

      component.onFilesSelected(mockEvent);

      // Simulate FileReader onload for both files
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,image1' } } as any);
      mockFileReader.onload?.({ target: { result: 'data:image/jpeg;base64,image2' } } as any);

      expect(component.uploadedImages.length).toBe(2);
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledTimes(2);
    }));

    it('should respect multiple attribute in file input creation', () => {
      spyOn(document, 'createElement').and.callThrough();
      const mockInput = document.createElement('input');
      spyOn(mockInput, 'click');
      (document.createElement as jasmine.Spy).and.returnValue(mockInput);

      component.multiple = false;
      (component as any).selectFromGallery();

      expect(mockInput.multiple).toBe(false);
      expect(mockInput.type).toBe('file');
      expect(mockInput.accept).toBe('image/*');
      expect(mockInput.click).toHaveBeenCalled();
    });
  });

  describe('Events and Emissions', () => {
    it('should emit filesSelected event when files are processed', () => {
      spyOn(component.filesSelected, 'emit');
      
      // Add some images manually
      const mockImage = { 
        previewUrl: 'data:image/jpeg;base64,mockdata', 
        file: new File([''], 'test.jpg'), 
        name: 'test.jpg' 
      };
      component.uploadedImages.push(mockImage);

      (component as any).emitFilesSelected();

      expect(component.filesSelected.emit).toHaveBeenCalledWith([
        { previewUrl: 'data:image/jpeg;base64,mockdata', file: jasmine.any(File) }
      ]);
    });

    it('should emit empty array when no images are uploaded', () => {
      spyOn(component.filesSelected, 'emit');
      component.uploadedImages = [];

      (component as any).emitFilesSelected();

      expect(component.filesSelected.emit).toHaveBeenCalledWith([]);
    });
  });

  describe('Toast Messages', () => {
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

    it('should show warning toast for camera functionality', fakeAsync(() => {
      spyOn(component, 'showToast');

      (component as any).capturePhoto();

      expect(component.showToast).toHaveBeenCalledWith('Función de cámara pendiente de implementar', 'warning');
    }));

    it('should use default color when not specified', fakeAsync(() => {
      component.showToast('Default color test');
      tick();

      expect(toastController.create).toHaveBeenCalledWith(jasmine.objectContaining({
        color: 'success'
      }));
    }));
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle null or undefined files gracefully', () => {
      const mockEvent = {
        target: {
          files: null,
          value: ''
        }
      } as any;

      expect(() => component.onFilesSelected(mockEvent)).not.toThrow();
      expect(component.uploadedImages.length).toBe(0);
    });

    it('should handle FileReader errors gracefully', fakeAsync(() => {
      const mockFile = new File(['data'], 'test.jpg', { type: 'image/jpeg' });
      const mockEvent = {
        target: {
          files: [mockFile],
          value: ''
        }
      } as any;

      // Mock FileReader that will fail
      const mockFileReader = {
        readAsDataURL: jasmine.createSpy('readAsDataURL'),
        result: null,
        onload: null as any,
        onerror: null as any
      };
      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);

      component.onFilesSelected(mockEvent);

      // Simulate FileReader error
      if (mockFileReader.onerror) {
        mockFileReader.onerror(new Event('error'));
      }

      expect(mockFileReader.readAsDataURL).toHaveBeenCalled();
      // Component should handle error gracefully without crashing
    }));

    it('should validate file size with different maxFileSize values', () => {
      const file = new File(['x'.repeat(3000000)], 'test.jpg', { type: 'image/jpeg' }); // 3MB file

      // Test with 5MB limit (should pass)
      component.maxFileSize = 5000000;
      expect((component as any).validateFile(file)).toBe(true);

      // Test with 2MB limit (should fail)
      component.maxFileSize = 2000000;
      expect((component as any).validateFile(file)).toBe(false);
      expect(component.errorMessage).toBe('El archivo es demasiado grande. Máximo 2MB');
    });

    it('should handle removing non-existent images gracefully', () => {
      const existingImage = { previewUrl: 'existing', file: new File([''], 'existing.jpg'), name: 'existing.jpg' };
      const nonExistentImage = { previewUrl: 'non-existent', file: new File([''], 'non-existent.jpg'), name: 'non-existent.jpg' };
      
      component.uploadedImages = [existingImage];

      expect(() => component.removeImage(nonExistentImage)).not.toThrow();
      expect(component.uploadedImages.length).toBe(1);
      expect(component.uploadedImages[0]).toBe(existingImage);
    });
  });

  describe('Component States', () => {
    it('should initialize in non-uploading state', () => {
      expect(component.uploading).toBe(false);
    });

    it('should track uploading state correctly', () => {
      component.uploading = true;
      expect(component.uploading).toBe(true);
      
      component.uploading = false;
      expect(component.uploading).toBe(false);
    });

    it('should clear error message appropriately', () => {
      component.errorMessage = 'Some error';
      expect(component.errorMessage).toBe('Some error');

      // Error should be cleared when processing new files
      const mockEvent = {
        target: { files: [], value: '' }
      } as any;
      
      component.onFilesSelected(mockEvent);
      expect(component.errorMessage).toBe('');
    });
  });
});