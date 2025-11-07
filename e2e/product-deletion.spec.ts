import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';
import { ProductFormPage } from './pages/product-form.page';
import { testProducts } from './helpers/test-data';

test.describe('Product Deletion - High Priority E2E Tests', () => {
  let productListPage: ProductListPage;
  let productFormPage: ProductFormPage;

  test.beforeEach(async ({ page }) => {
    productListPage = new ProductListPage(page);
    productFormPage = new ProductFormPage(page);
    
    // Navigate to products page
    await productListPage.goto();
  });

  test('should delete product after confirmation', async ({ page }) => {
    let productToDelete: string;
    let initialProductCount: number;

    await test.step('Identify product to delete and get initial count', async () => {
      await productListPage.waitForPageLoad();
      
      // Get current product count and select product to delete
      initialProductCount = await productListPage.getProductCount();
      expect(initialProductCount).toBeGreaterThan(0);
      
      const productTitles = await productListPage.getVisibleProducts();
      productToDelete = productTitles[0];
      expect(productToDelete).toBeTruthy();
    });

    await test.step('Initiate product deletion', async () => {
      // Click delete button for the selected product
      await productListPage.deleteProduct(productToDelete);
      
      // Verify confirmation dialog appears
      await expect(productListPage.confirmDialog).toBeVisible();
      
      // Verify dialog contains expected text
      await expect(productListPage.confirmDialog).toContainText('Confirmar eliminación');
      await expect(productListPage.confirmDialog).toContainText(productToDelete);
    });

    await test.step('Confirm deletion', async () => {
      // Confirm the deletion
      await productListPage.confirmDelete();
      
      // Wait for success toast
      await productListPage.waitForToast('eliminado correctamente');
    });

    await test.step('Verify product was removed from list', async () => {
      await productListPage.waitForPageLoad();
      
      // Product should no longer be visible
      const isProductStillVisible = await productListPage.isProductVisible(productToDelete);
      expect(isProductStillVisible).toBe(false);
      
      // Product count should decrease
      const finalProductCount = await productListPage.getProductCount();
      expect(finalProductCount).toBe(initialProductCount - 1);
    });
  });

  test('should cancel product deletion when user cancels', async ({ page }) => {
    let productToDelete: string;
    let initialProductCount: number;

    await test.step('Setup deletion test', async () => {
      await productListPage.waitForPageLoad();
      
      initialProductCount = await productListPage.getProductCount();
      const productTitles = await productListPage.getVisibleProducts();
      productToDelete = productTitles[0];
    });

    await test.step('Initiate deletion and cancel', async () => {
      // Click delete button
      await productListPage.deleteProduct(productToDelete);
      
      // Verify confirmation dialog appears
      await expect(productListPage.confirmDialog).toBeVisible();
      
      // Cancel the deletion
      await productListPage.cancelDelete();
      
      // Dialog should disappear
      await expect(productListPage.confirmDialog).toBeHidden();
    });

    await test.step('Verify product was NOT deleted', async () => {
      // Product should still be visible
      const isProductStillVisible = await productListPage.isProductVisible(productToDelete);
      expect(isProductStillVisible).toBe(true);
      
      // Product count should remain the same
      const finalProductCount = await productListPage.getProductCount();
      expect(finalProductCount).toBe(initialProductCount);
    });
  });

  test('should create and immediately delete a product (full lifecycle)', async ({ page }) => {
    const testProduct = {
      ...testProducts.sports,
      title: 'Product to Delete - ' + Date.now(),
      sku: 'DELETE' + Date.now().toString().slice(-4)
    };

    await test.step('Create a new product for deletion testing', async () => {
      // Create the product
      await productListPage.clickCreateProduct();
      await productFormPage.waitForModalOpen();
      
      await productFormPage.fillBasicInfo(testProduct);
      await productFormPage.selectBrand(1);
      await productFormPage.selectShape(1);
      await productFormPage.selectMaterial(1);
      await productFormPage.selectGenders([1]);
      await productFormPage.selectColorsForVariant(0, ['Negro']);
      await productFormPage.addImageToVariant(0);
      
      await productFormPage.submit();
      await productFormPage.waitForToast('creado correctamente');
      await productFormPage.waitForModalClose();
      
      // Verify product was created
      const isProductCreated = await productListPage.isProductVisible(testProduct.title);
      expect(isProductCreated).toBe(true);
    });

    await test.step('Delete the newly created product', async () => {
      // Delete the product we just created
      await productListPage.deleteProduct(testProduct.title);
      await expect(productListPage.confirmDialog).toBeVisible();
      await productListPage.confirmDelete();
      await productListPage.waitForToast('eliminado correctamente');
      
      // Verify product was deleted
      const isProductDeleted = await productListPage.isProductVisible(testProduct.title);
      expect(isProductDeleted).toBe(false);
    });
  });

  test('should handle deletion errors gracefully', async ({ page }) => {
    await test.step('Setup test environment', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      expect(productTitles.length).toBeGreaterThan(0);
    });

    await test.step('Simulate network failure during deletion', async () => {
      const productTitles = await productListPage.getVisibleProducts();
      const productToDelete = productTitles[0];
      
      // Intercept delete request and make it fail
      await page.route('**/api/products/**', route => {
        if (route.request().method() === 'DELETE') {
          route.fulfill({
            status: 500,
            body: JSON.stringify({ error: 'Server error' })
          });
        } else {
          route.continue();
        }
      });
      
      // Attempt deletion
      await productListPage.deleteProduct(productToDelete);
      await productListPage.confirmDelete();
      
      // Should show error toast
      await productListPage.waitForToast('Error al eliminar');
      
      // Product should still be visible (deletion failed)
      const isProductStillVisible = await productListPage.isProductVisible(productToDelete);
      expect(isProductStillVisible).toBe(true);
      
      // Remove the route interception
      await page.unroute('**/api/products/**');
    });
  });

  test('should delete multiple products in sequence', async ({ page }) => {
    let initialProductCount: number;
    let productsToDelete: string[];

    await test.step('Setup multiple products for deletion', async () => {
      await productListPage.waitForPageLoad();
      
      initialProductCount = await productListPage.getProductCount();
      const allProducts = await productListPage.getVisibleProducts();
      
      // Select first 2 products for deletion (if available)
      productsToDelete = allProducts.slice(0, Math.min(2, allProducts.length));
      expect(productsToDelete.length).toBeGreaterThan(0);
    });

    await test.step('Delete products sequentially', async () => {
      for (const productTitle of productsToDelete) {
        await productListPage.deleteProduct(productTitle);
        await expect(productListPage.confirmDialog).toBeVisible();
        await productListPage.confirmDelete();
        await productListPage.waitForToast('eliminado correctamente');
        
        // Verify product was deleted
        const isDeleted = await productListPage.isProductVisible(productTitle);
        expect(isDeleted).toBe(false);
        
        // Wait between deletions
        await page.waitForTimeout(1000);
      }
    });

    await test.step('Verify final state', async () => {
      await productListPage.waitForPageLoad();
      
      const finalProductCount = await productListPage.getProductCount();
      expect(finalProductCount).toBe(initialProductCount - productsToDelete.length);
    });
  });

  test('should show appropriate confirmation dialog content', async ({ page }) => {
    await test.step('Verify confirmation dialog content and options', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToTest = productTitles[0];
      
      // Initiate deletion
      await productListPage.deleteProduct(productToTest);
      
      // Verify dialog content
      await expect(productListPage.confirmDialog).toBeVisible();
      await expect(productListPage.confirmDialog).toContainText('Confirmar eliminación');
      await expect(productListPage.confirmDialog).toContainText(productToTest);
      await expect(productListPage.confirmDialog).toContainText('¿Estás seguro');
      
      // Verify buttons are present
      await expect(productListPage.confirmDeleteButton).toBeVisible();
      await expect(productListPage.cancelDeleteButton).toBeVisible();
      
      // Verify button labels
      await expect(productListPage.confirmDeleteButton).toContainText('Eliminar');
      await expect(productListPage.cancelDeleteButton).toContainText('Cancelar');
      
      // Cancel to clean up
      await productListPage.cancelDelete();
    });
  });

  test('should maintain list state after deletion', async ({ page }) => {
    let searchTerm: string;
    let initialFilteredCount: number;

    await test.step('Apply search filter and get initial state', async () => {
      await productListPage.waitForPageLoad();
      
      // Apply a search filter
      searchTerm = 'Gafas';
      await productListPage.searchProduct(searchTerm);
      
      initialFilteredCount = await productListPage.getProductCount();
      expect(initialFilteredCount).toBeGreaterThan(0);
    });

    await test.step('Delete a product while filter is active', async () => {
      const filteredProducts = await productListPage.getVisibleProducts();
      const productToDelete = filteredProducts[0];
      
      await productListPage.deleteProduct(productToDelete);
      await productListPage.confirmDelete();
      await productListPage.waitForToast('eliminado correctamente');
    });

    await test.step('Verify filter remains active after deletion', async () => {
      await productListPage.waitForPageLoad();
      
      // Search filter should still be active
      const searchValue = await productListPage.searchInput.inputValue();
      expect(searchValue).toBe(searchTerm);
      
      // Filtered count should decrease by 1
      const finalFilteredCount = await productListPage.getProductCount();
      expect(finalFilteredCount).toBe(initialFilteredCount - 1);
    });
  });
});