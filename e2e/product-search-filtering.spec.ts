import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';
import { ProductFormPage } from './pages/product-form.page';
import { testProducts } from './helpers/test-data';

test.describe.configure({ mode: 'serial' });
test.describe('Product Search and Filtering - High Priority E2E Tests', () => {
  let productListPage: ProductListPage;
  let productFormPage: ProductFormPage;

  test.beforeEach(async ({ page }) => {
    productListPage = new ProductListPage(page);
    productFormPage = new ProductFormPage(page);
    
    // Navigate to products page
    await productListPage.goto();
    await productListPage.waitForPageLoad();
  });

  test('should search products by title', async ({ page }) => {
    let allProducts: string[];
    let initialCount: number;

    await test.step('Get initial product list', async () => {
      allProducts = await productListPage.getVisibleProducts();
      initialCount = allProducts.length;
      expect(initialCount).toBeGreaterThan(0);
    });

    await test.step('Search for specific product', async () => {
      // Use a common term that should match some products
      const searchTerm = 'Product';
      await productListPage.searchProduct(searchTerm);
      
      // Get filtered results
      const filteredProducts = await productListPage.getVisibleProducts();
      const filteredCount = filteredProducts.length;
      
      // Results should be filtered (unless all products contain the term)
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      
      // Each visible product should contain the search term
      for (const product of filteredProducts) {
        expect(product.toLowerCase()).toContain(searchTerm.toLowerCase());
      }
    });

    await test.step('Clear search should show all products', async () => {
      await productListPage.searchProduct('');
      
      const restoredProducts = await productListPage.getVisibleProducts();
      expect(restoredProducts.length).toBe(initialCount);
    });
  });

  test('should search products by partial matches', async ({ page }) => {
    await test.step('Test partial title search', async () => {
      const allProducts = await productListPage.getVisibleProducts();
      
      if (allProducts.length > 0) {
        // Take first product and search by partial title
        const firstProduct = allProducts[0];
        const partialTerm = firstProduct.split(' ')[0]; // First word
        
        await productListPage.searchProduct(partialTerm);
        
        const results = await productListPage.getVisibleProducts();
        expect(results.length).toBeGreaterThanOrEqual(1);
        
        // First product should still be visible
        const isFirstProductVisible = await productListPage.isProductVisible(firstProduct);
        expect(isFirstProductVisible).toBe(true);
      }
    });
  });

  test('should filter products by status (Active/Inactive)', async ({ page }) => {
    let initialCount: number;

    await test.step('Get initial count', async () => {
      initialCount = await productListPage.getProductCount();
      expect(initialCount).toBeGreaterThan(0);
    });

    await test.step('Filter by active products', async () => {
      await productListPage.filterByStatus('active');
      
      const activeCount = await productListPage.getProductCount();
      // Should have active products (assuming some exist)
      expect(activeCount).toBeGreaterThanOrEqual(0);
      expect(activeCount).toBeLessThanOrEqual(initialCount);
    });

    await test.step('Filter by inactive products', async () => {
      await productListPage.filterByStatus('inactive');
      
      const inactiveCount = await productListPage.getProductCount();
      // Should show inactive products (might be 0)
      expect(inactiveCount).toBeGreaterThanOrEqual(0);
      expect(inactiveCount).toBeLessThanOrEqual(initialCount);
    });

    await test.step('Show all products', async () => {
      await productListPage.filterByStatus('all');
      
      const allCount = await productListPage.getProductCount();
      expect(allCount).toBe(initialCount);
    });
  });

  test('should combine search and status filter', async ({ page }) => {
    await test.step('Apply search term and status filter together', async () => {
      // First apply search
      const searchTerm = 'Product';
      await productListPage.searchProduct(searchTerm);
      
      const searchOnlyCount = await productListPage.getProductCount();
      
      // Then apply status filter
      await productListPage.filterByStatus('active');
      
      const combinedCount = await productListPage.getProductCount();
      
      // Combined filter should show equal or fewer results
      expect(combinedCount).toBeLessThanOrEqual(searchOnlyCount);
      
      // Verify visible products match both criteria
      const visibleProducts = await productListPage.getVisibleProducts();
      for (const product of visibleProducts) {
        expect(product.toLowerCase()).toContain(searchTerm.toLowerCase());
      }
    });
  });

  test('should handle search with no results', async ({ page }) => {
    await test.step('Search for non-existent product', async () => {
      const nonExistentTerm = 'NonExistentProduct12345XYZ';
      await productListPage.searchProduct(nonExistentTerm);
      
      const resultCount = await productListPage.getProductCount();
      expect(resultCount).toBe(0);
      
      // Should show no results state or empty list
      const noResultsMessage = page.locator('ion-text:has-text("No se encontraron"), .no-results, .empty-state');
      if (await noResultsMessage.count() > 0) {
        await expect(noResultsMessage).toBeVisible();
      }
    });

    await test.step('Clear search should restore products', async () => {
      await productListPage.searchProduct('');
      
      const restoredCount = await productListPage.getProductCount();
      expect(restoredCount).toBeGreaterThan(0);
    });
  });

  test('should maintain search state during pagination', async ({ page }) => {
    await test.step('Apply search filter', async () => {
      const searchTerm = 'Product';
      await productListPage.searchProduct(searchTerm);
      
      const initialFilteredCount = await productListPage.getProductCount();
      expect(initialFilteredCount).toBeGreaterThan(0);
    });

    await test.step('Trigger pagination and verify search persists', async () => {
      // Scroll to load more products (if pagination exists)
      await productListPage.scrollToLoadMore();
      
      // Search should still be active
      const searchValue = await productListPage.searchInput.inputValue();
      expect(searchValue).toBe('Product');
      
      // All visible products should still match search
      const allVisible = await productListPage.getVisibleProducts();
      for (const product of allVisible) {
        expect(product.toLowerCase()).toContain('product');
      }
    });
  });

  test('should search by brand name', async ({ page }) => {
    await test.step('Search for products by brand', async () => {
      // Search for a common brand term
      const brandTerm = 'Ray-Ban';
      await productListPage.searchProduct(brandTerm);
      
      const brandResults = await productListPage.getVisibleProducts();
      
      // If there are results, they should contain brand name
      // (Note: This depends on how search is implemented - title vs all fields)
      if (brandResults.length > 0) {
        // At least some results should match the brand
        const hasMatchingResults = brandResults.some(product => 
          product.toLowerCase().includes(brandTerm.toLowerCase())
        );
        expect(hasMatchingResults).toBe(true);
      }
    });
  });

  test('should handle real-time search updates', async ({ page }) => {
    await test.step('Test incremental search', async () => {
      const searchTerm = 'Product';
      
      // Type character by character and verify updates
      for (let i = 1; i <= searchTerm.length; i++) {
        const partialTerm = searchTerm.substring(0, i);
        await productListPage.searchProduct(partialTerm);
        
        // Wait for search to update
        await page.waitForTimeout(500);
        
        // Results should update with each character
        const currentResults = await productListPage.getVisibleProducts();
        
        // All visible results should match the current partial term
        for (const product of currentResults) {
          expect(product.toLowerCase()).toContain(partialTerm.toLowerCase());
        }
      }
    });
  });

  test('should create product and immediately search for it', async ({ page }) => {
    const uniqueProduct = {
      ...testProducts.basic,
      title: 'Unique Search Test Product - ' + Date.now(),
      sku: 'SEARCH' + Date.now().toString().slice(-4)
    };

    await test.step('Create unique product for search testing', async () => {
      await productListPage.clickCreateProduct();
      await productFormPage.waitForModalOpen();
      
      await productFormPage.fillBasicInfo(uniqueProduct);
      await productFormPage.selectBrand(1);
      await productFormPage.selectShape(1);
      await productFormPage.selectMaterial(1);
      await productFormPage.selectGenders([1]);
      await productFormPage.selectColorsForVariant(0, ['Negro']);
      await productFormPage.addImageToVariant(0);
      
      await productFormPage.submit();
      await productFormPage.waitForToast('creado correctamente');
      await productFormPage.waitForModalClose();
    });

    await test.step('Search for the newly created product', async () => {
      // Search using a unique part of the title
      const searchTerm = 'Unique Search Test';
      await productListPage.searchProduct(searchTerm);
      
      // Should find exactly our product
      const searchResults = await productListPage.getVisibleProducts();
      expect(searchResults.length).toBe(1);
      expect(searchResults[0]).toBe(uniqueProduct.title);
    });

    await test.step('Clean up - delete the test product', async () => {
      await productListPage.deleteProduct(uniqueProduct.title);
      await productListPage.confirmDelete();
      await productListPage.waitForToast('eliminado correctamente');
    });
  });

  test('should handle special characters in search', async ({ page }) => {
    await test.step('Search with special characters', async () => {
      const specialTerms = ['@', '#', '%', '&', '()', '-', '_'];
      
      for (const term of specialTerms) {
        await productListPage.searchProduct(term);
        
        // Should not crash and should return results appropriately
        const results = await productListPage.getProductCount();
        expect(results).toBeGreaterThanOrEqual(0);
        
        // Clear between searches
        await productListPage.searchProduct('');
        await page.waitForTimeout(300);
      }
    });
  });

  test('should maintain filter state when navigating back from product details', async ({ page }) => {
    let searchTerm: string;
    let filteredProducts: string[];

    await test.step('Apply search filter', async () => {
      searchTerm = 'Product';
      await productListPage.searchProduct(searchTerm);
      filteredProducts = await productListPage.getVisibleProducts();
      expect(filteredProducts.length).toBeGreaterThan(0);
    });

    await test.step('Open product details and return', async () => {
      const productToView = filteredProducts[0];
      
      // Open product for editing
      await productListPage.clickProduct(productToView);
      await productFormPage.waitForModalOpen();
      
      // Close without making changes
      await productFormPage.close();
      await productListPage.waitForPageLoad();
    });

    await test.step('Verify search filter persisted', async () => {
      // Search should still be active
      const currentSearchValue = await productListPage.searchInput.inputValue();
      expect(currentSearchValue).toBe(searchTerm);
      
      // Filtered products should still be shown
      const currentProducts = await productListPage.getVisibleProducts();
      expect(currentProducts).toEqual(filteredProducts);
    });
  });
});