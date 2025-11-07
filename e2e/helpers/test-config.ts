export const testConfig = {
  // Base URLs
  baseUrl: 'http://localhost:4200',
  apiUrl: 'http://localhost:3000/api',
  
  // Timeouts (in milliseconds)
  timeout: {
    short: 5000,
    medium: 10000,
    long: 30000,
    pageLoad: 15000,
    network: 10000
  },
  
  // Test data
  selectors: {
    // Navigation
    productsTab: 'ion-tab-button[tab="products"]',
    dashboardTab: 'ion-tab-button[tab="dashboard"]',
    
    // Product list
    productCard: 'ion-card, .product-card, ion-item',
    createProductBtn: 'ion-fab-button, [data-testid="create-product"]',
    searchInput: 'ion-searchbar input',
    statusFilter: 'ion-select[formControlName="status"]',
    
    // Product form
    modalContainer: 'ion-modal',
    titleInput: 'input[formControlName="title"]',
    descriptionTextarea: 'textarea[formControlName="description"]',
    priceInput: 'input[formControlName="price"]',
    skuInput: 'input[formControlName="sku"]',
    submitBtn: 'ion-button[type="submit"]',
    
    // Variants
    variantCard: '.variant-card, .variant-item',
    addVariantBtn: 'button:has-text("Agregar Variante")',
    colorSelectBtn: 'button:has-text("Seleccionar Colores")',
    
    // Images
    imageUploadArea: '.image-upload, app-image-upload',
    addImageBtn: 'button:has(ion-icon[name="camera"])',
    imagePreview: '.image-preview img',
    
    // Feedback
    toast: 'ion-toast',
    alert: 'ion-alert',
    spinner: 'ion-spinner'
  },
  
  // Test scenarios
  scenarios: {
    // Default products for testing
    testProducts: {
      minimal: {
        title: 'Minimal Test Product',
        description: 'Basic product for testing minimal requirements',
        price: 50.00,
        sku: 'MIN001'
      },
      complete: {
        title: 'Complete Test Product',
        description: 'Full product with all features for comprehensive testing',
        price: 150.00,
        sku: 'COMP001',
        variants: 2,
        imagesPerVariant: 3
      }
    },
    
    // Search terms
    searchTerms: {
      common: ['Gafas', 'Lentes', 'Anteojos', 'Ray-Ban', 'Oakley'],
      special: ['@', '#', '%', '&', '()', '-', '_'],
      nonExistent: 'NonExistentProduct12345XYZ'
    }
  },
  
  // Browser settings for different test types
  browsers: {
    desktop: {
      width: 1920,
      height: 1080,
      userAgent: 'desktop'
    },
    mobile: {
      width: 375,
      height: 667,
      userAgent: 'mobile',
      isMobile: true,
      hasTouch: true
    },
    tablet: {
      width: 768,
      height: 1024,
      userAgent: 'tablet',
      isMobile: true,
      hasTouch: true
    }
  },
  
  // API endpoints for mocking/testing
  api: {
    endpoints: {
      products: '/products',
      brands: '/brands',
      categories: '/categories',
      colors: '/colors',
      shapes: '/shapes',
      materials: '/materials',
      genders: '/genders'
    }
  },
  
  // Test environment flags
  flags: {
    skipSlowTests: process.env.SKIP_SLOW_TESTS === 'true',
    mockExternalServices: process.env.MOCK_EXTERNAL === 'true',
    headlessMode: process.env.HEADLESS !== 'false',
    recordVideo: process.env.RECORD_VIDEO === 'true',
    takeScreenshots: process.env.SCREENSHOTS !== 'false'
  }
};

export default testConfig;