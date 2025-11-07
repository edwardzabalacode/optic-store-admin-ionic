import { of, throwError } from 'rxjs';
import { 
  mockProducts, 
  mockBrands, 
  mockCategories, 
  mockColors,
  createMockProduct,
  createMockApiResponse 
} from './product.mock';

// Mock ProductService
export const mockProductService = {
  getProducts: jasmine.createSpy('getProducts').and.returnValue(
    of(createMockApiResponse(mockProducts, {
      pagination: {
        page: 1,
        pageSize: 20,
        pageCount: 1,
        total: mockProducts.length
      }
    }))
  ),
  
  getProduct: jasmine.createSpy('getProduct').and.returnValue(
    of([mockProducts[0]])
  ),
  
  createProduct: jasmine.createSpy('createProduct').and.returnValue(
    of(createMockApiResponse([createMockProduct()]))
  ),
  
  updateProduct: jasmine.createSpy('updateProduct').and.returnValue(
    of(createMockApiResponse([mockProducts[0]]))
  ),
  
  deleteProduct: jasmine.createSpy('deleteProduct').and.returnValue(
    of(void 0)
  ),
  
  createProductVariant: jasmine.createSpy('createProductVariant').and.returnValue(
    of(createMockApiResponse([mockProducts[0].product_variants[0]]))
  ),
  
  updateProductVariant: jasmine.createSpy('updateProductVariant').and.returnValue(
    of(createMockApiResponse([mockProducts[0].product_variants[0]]))
  ),
  
  deleteProductVariant: jasmine.createSpy('deleteProductVariant').and.returnValue(
    of(void 0)
  ),
  
  uploadImage: jasmine.createSpy('uploadImage').and.returnValue(
    of([{ id: 1, url: '/test-image.jpg' }])
  )
};

// Mock AuthService
export const mockAuthService = {
  initializeAuthState: jasmine.createSpy('initializeAuthState').and.returnValue(
    Promise.resolve()
  ),
  
  login: jasmine.createSpy('login').and.returnValue(
    of({ jwt: 'mock-jwt-token', user: { id: 1, email: 'test@test.com' } })
  ),
  
  logout: jasmine.createSpy('logout').and.returnValue(
    Promise.resolve()
  ),
  
  getAuthHeader: jasmine.createSpy('getAuthHeader').and.returnValue(
    Promise.resolve({ headers: { Authorization: 'Bearer mock-jwt-token' } })
  ),
  
  checkIfLoggedIn: jasmine.createSpy('checkIfLoggedIn').and.returnValue(
    Promise.resolve(true)
  ),
  
  isAuthenticated: jasmine.createSpy('isAuthenticated').and.returnValue(
    of(true)
  )
};

// Mock BrandService
export const mockBrandService = {
  getBrands: jasmine.createSpy('getBrands').and.returnValue(
    of(mockBrands)
  )
};

// Mock CategoryService
export const mockCategoryService = {
  getCategories: jasmine.createSpy('getCategories').and.returnValue(
    of(mockCategories)
  )
};

// Mock ColorService
export const mockColorService = {
  getColors: jasmine.createSpy('getColors').and.returnValue(
    of(createMockApiResponse(mockColors))
  )
};

// Mock GoodListService
export const mockGoodListService = {
  getGoodLists: jasmine.createSpy('getGoodLists').and.returnValue(
    of([])
  )
};

// Mock ShapeService
export const mockShapeService = {
  getShapes: jasmine.createSpy('getShapes').and.returnValue(
    of([])
  )
};

// Mock MaterialService
export const mockMaterialService = {
  getMaterials: jasmine.createSpy('getMaterials').and.returnValue(
    of([])
  )
};

// Mock GenderService
export const mockGenderService = {
  getGenders: jasmine.createSpy('getGenders').and.returnValue(
    of([])
  )
};

// Mock LensStyleService
export const mockLensStyleService = {
  getLensStyles: jasmine.createSpy('getLensStyles').and.returnValue(
    of([])
  )
};

// Mock SizeService
export const mockSizeService = {
  getSizes: jasmine.createSpy('getSizes').and.returnValue(
    of([])
  )
};

// Mock Ionic Controllers
export const mockModalController = {
  create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
    present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
    onDidDismiss: jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ 
      data: null, 
      role: 'success' 
    }))
  })),
  dismiss: jasmine.createSpy('dismiss').and.returnValue(Promise.resolve())
};

export const mockAlertController = {
  create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
    present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
  }))
};

export const mockToastController = {
  create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
    present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
  }))
};

export const mockActionSheetController = {
  create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
    present: jasmine.createSpy('present').and.returnValue(Promise.resolve())
  }))
};

// Helper para resetear todos los spies
export const resetAllServiceMocks = () => {
  // Reset ProductService
  Object.values(mockProductService).forEach(spy => {
    if (typeof spy === 'function' && spy.calls) {
      spy.calls.reset();
    }
  });
  
  // Reset otros servicios
  mockAuthService.login.calls?.reset();
  mockBrandService.getBrands.calls?.reset();
  mockCategoryService.getCategories.calls?.reset();
  mockColorService.getColors.calls?.reset();
  
  // Reset controllers
  mockModalController.create.calls?.reset();
  mockAlertController.create.calls?.reset();
  mockToastController.create.calls?.reset();
};

// Helper para simular errores
export const mockServiceError = (serviceName: string, methodName: string, error: any = 'Test error') => {
  const services: any = {
    productService: mockProductService,
    authService: mockAuthService,
    brandService: mockBrandService,
    categoryService: mockCategoryService,
    colorService: mockColorService
  };
  
  if (services[serviceName] && services[serviceName][methodName]) {
    services[serviceName][methodName].and.returnValue(throwError(() => error));
  }
};