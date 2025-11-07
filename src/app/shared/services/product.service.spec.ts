import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProductService } from './product.service';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';
import { of } from 'rxjs';
import { 
  createMockProduct, 
  createMockApiResponse, 
  createMockProductVariant,
  mockProducts
} from '../../../testing/mocks/product.mock';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAuthHeader']);
    
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        { provide: AuthService, useValue: authSpy },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    
    // Setup AuthService to return headers immediately (synchronous)
    authServiceSpy.getAuthHeader.and.returnValue(
      Promise.resolve({ headers: { Authorization: 'Bearer test-token' } })
    );
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getProducts', () => {
    it('should fetch products with pagination and populate relations', fakeAsync(() => {
      const mockResponse = createMockApiResponse(mockProducts, {
        pagination: { page: 1, pageSize: 20, pageCount: 1, total: 5 }
      });
      let result: any;

      service.getProducts(1, 20).subscribe(response => {
        result = response;
      });

      // Wait for AuthService Promise to resolve
      tick();

      const req = httpMock.expectOne((request) => 
        request.url === `${environment.API_URL}/products` &&
        request.params.get('pagination[page]') === '1' &&
        request.params.get('pagination[pageSize]') === '20' &&
        request.params.has('populate[0]')
      );
      
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
      req.flush(mockResponse);

      tick();

      expect(result).toEqual(mockResponse);
      expect(result.data.length).toBe(5);
      expect(result.meta.pagination.page).toBe(1);
    }));

    it('should handle errors when fetching products', fakeAsync(() => {
      let errorResult: any;

      service.getProducts().subscribe({
        next: () => fail('Expected error'),
        error: (error) => errorResult = error
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne((request) => 
        request.url === `${environment.API_URL}/products`
      );
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      tick();

      expect(errorResult.status).toBe(500);
    }));
  });

  describe('createProduct', () => {
    it('should create a new product successfully', fakeAsync(() => {
      const newProduct = createMockProduct();
      const mockResponse = createMockApiResponse([newProduct]);
      let result: any;

      service.createProduct(newProduct).subscribe(response => {
        result = response;
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ data: newProduct });
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
      req.flush(mockResponse);

      tick();

      expect(result).toEqual(mockResponse);
      expect(result.data[0]).toEqual(jasmine.objectContaining({
        title: newProduct.title,
        description: newProduct.description
      }));
    }));

    it('should handle validation errors when creating product', fakeAsync(() => {
      const invalidProduct = { title: '' };
      let errorResult: any;

      service.createProduct(invalidProduct).subscribe({
        next: () => fail('Expected error'),
        error: (error) => errorResult = error
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products`);
      req.flush(
        { message: 'Title is required - validation failed' }, 
        { status: 400, statusText: 'Bad Request' }
      );

      tick();

      expect(errorResult.status).toBe(400);
      expect(errorResult.error.message).toContain('validation');
    }));
  });

  describe('updateProduct', () => {
    it('should update an existing product', fakeAsync(() => {
      const productId = 'test-doc-id';
      const updatedProduct = { ...mockProducts[0], title: 'Updated Title' };
      const mockResponse = createMockApiResponse([updatedProduct]);
      let result: any;

      service.updateProduct(productId, updatedProduct).subscribe(response => {
        result = response;
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products/${productId}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ data: updatedProduct });
      req.flush(mockResponse);

      tick();

      expect(result.data[0].title).toBe('Updated Title');
    }));

    it('should handle not found error when updating product', fakeAsync(() => {
      const productId = 'non-existent-id';
      const updatedProduct = mockProducts[0];
      let errorResult: any;

      service.updateProduct(productId, updatedProduct).subscribe({
        next: () => fail('Expected error'),
        error: (error) => errorResult = error
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products/${productId}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });

      tick();

      expect(errorResult.status).toBe(404);
    }));
  });

  describe('deleteProduct', () => {
    it('should delete a product successfully', fakeAsync(() => {
      const productId = 'test-doc-id';
      let completed = false;

      service.deleteProduct(productId).subscribe({
        next: () => completed = true
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products/${productId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);

      tick();

      expect(completed).toBe(true);
    }));

    it('should handle error when deleting product', fakeAsync(() => {
      const productId = 'test-doc-id';
      let errorResult: any;

      service.deleteProduct(productId).subscribe({
        next: () => fail('Expected error'),
        error: (error) => errorResult = error
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/products/${productId}`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });

      tick();

      expect(errorResult.status).toBe(403);
    }));
  });

  describe('uploadImage', () => {
    it('should upload image successfully', fakeAsync(() => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const formData = new FormData();
      formData.append('files', file);
      const mockImageResponse = [{ id: 1, url: '/uploads/test.jpg' }];
      let result: any;

      service.uploadImage(formData).subscribe(response => {
        result = response;
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/upload`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(formData);
      req.flush(mockImageResponse);

      tick();

      expect(result).toEqual(mockImageResponse);
      expect(result[0].id).toBe(1);
    }));

    it('should handle upload error', fakeAsync(() => {
      const formData = new FormData();
      let errorResult: any;

      service.uploadImage(formData).subscribe({
        next: () => fail('Expected error'),
        error: (error) => errorResult = error
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/upload`);
      req.flush('File too large', { status: 413, statusText: 'Payload Too Large' });

      tick();

      expect(errorResult.status).toBe(413);
    }));
  });

  describe('Product Variants', () => {
    it('should create product variant successfully', fakeAsync(() => {
      const variant = createMockProductVariant();
      const mockResponse = createMockApiResponse([variant]);
      let result: any;

      service.createProductVariant(variant).subscribe(response => {
        result = response;
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/product-variants`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ data: variant });
      req.flush(mockResponse);

      tick();

      expect(result).toEqual(mockResponse);
    }));

    it('should update product variant successfully', fakeAsync(() => {
      const variantId = 'variant-doc-id';
      const variant = createMockProductVariant();
      const mockResponse = createMockApiResponse([variant]);
      let result: any;

      service.updateProductVariant(variantId, variant).subscribe(response => {
        result = response;
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/product-variants/${variantId}`);
      expect(req.request.method).toBe('PUT');
      req.flush(mockResponse);

      tick();

      expect(result).toEqual(mockResponse);
    }));

    it('should delete product variant successfully', fakeAsync(() => {
      const variantId = 'variant-doc-id';
      let completed = false;

      service.deleteProductVariant(variantId).subscribe({
        next: () => completed = true
      });

      tick(); // Resolve AuthService

      const req = httpMock.expectOne(`${environment.API_URL}/product-variants/${variantId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);

      tick();

      expect(completed).toBe(true);
    }));
  });
});