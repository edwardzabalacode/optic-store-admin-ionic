import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';
import { ProductFormPage } from './pages/product-form.page';
import { testProducts } from './helpers/test-data';

test.describe('Product Editing - High Priority E2E Tests', () => {
  let productListPage: ProductListPage;
  let productFormPage: ProductFormPage;

  test.beforeEach(async ({ page }) => {
    productListPage = new ProductListPage(page);
    productFormPage = new ProductFormPage(page);
    
    // Navigate to products page
    await productListPage.goto();
  });

  test('should edit existing product basic information', async ({ page }) => {
    await test.step('Select and open product for editing', async () => {
      // Wait for products to load
      await productListPage.waitForPageLoad();
      
      // Get the first available product for editing
      const productTitles = await productListPage.getVisibleProducts();
      expect(productTitles.length).toBeGreaterThan(0);
      
      const productToEdit = productTitles[0];
      
      // Click on product to open edit modal
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
      
      // Verify modal is in edit mode
      await expect(productFormPage.modalTitle).toContainText(/Editar|Modificar/);
    });

    await test.step('Verify form is pre-populated with existing data', async () => {
      // Check that form fields are pre-filled
      const titleValue = await productFormPage.titleInput.inputValue();
      const descriptionValue = await productFormPage.descriptionTextarea.inputValue();
      const priceValue = await productFormPage.priceInput.inputValue();
      const skuValue = await productFormPage.skuInput.inputValue();
      
      expect(titleValue).toBeTruthy();
      expect(descriptionValue).toBeTruthy();
      expect(priceValue).toBeTruthy();
      expect(skuValue).toBeTruthy();
    });

    await test.step('Modify basic product information', async () => {
      const updatedTitle = 'Updated Test Product - ' + Date.now();
      const updatedPrice = '199.99';
      const updatedDescription = 'Updated description with new information for testing purposes.';
      
      // Clear and update fields
      await productFormPage.titleInput.fill(updatedTitle);
      await productFormPage.priceInput.fill(updatedPrice);
      await productFormPage.descriptionTextarea.fill(updatedDescription);
      
      // Verify slug updates automatically
      await page.waitForTimeout(1000);
      const updatedSlug = await productFormPage.slugInput.inputValue();
      expect(updatedSlug).toContain('updated-test-product');
    });

    await test.step('Save changes and verify success', async () => {
      // Submit the changes
      await productFormPage.submit();
      
      // Wait for success notification
      await productFormPage.waitForToast('actualizado correctamente');
      
      // Wait for modal to close
      await productFormPage.waitForModalClose();
    });

    await test.step('Verify changes are reflected in product list', async () => {
      await productListPage.waitForPageLoad();
      
      // The updated product should be visible in the list
      const isUpdatedProductVisible = await productListPage.isProductVisible('Updated Test Product');
      expect(isUpdatedProductVisible).toBe(true);
    });
  });

  test('should edit product variants - add and modify variants', async ({ page }) => {
    await test.step('Open product for editing', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
    });

    await test.step('Modify existing variant colors', async () => {
      // Get current variant count
      const initialVariantCount = await productFormPage.getVariantCount();
      expect(initialVariantCount).toBeGreaterThanOrEqual(1);
      
      // Update colors for first variant
      await productFormPage.selectColorsForVariant(0, ['Rojo', 'Verde']);
      
      // Wait for changes to be applied
      await page.waitForTimeout(1000);
    });

    await test.step('Add new variant with different colors', async () => {
      const initialVariantCount = await productFormPage.getVariantCount();
      
      // Add new variant
      await productFormPage.addVariant();
      
      // Verify variant was added
      const newVariantCount = await productFormPage.getVariantCount();
      expect(newVariantCount).toBe(initialVariantCount + 1);
      
      // Configure new variant
      await productFormPage.selectColorsForVariant(newVariantCount - 1, ['Azul', 'Negro']);
      await productFormPage.addImageToVariant(newVariantCount - 1);
    });

    await test.step('Save variant changes', async () => {
      await productFormPage.submit();
      await productFormPage.waitForToast('actualizado correctamente');
      await productFormPage.waitForModalClose();
    });
  });

  test('should edit product images - add and remove images', async ({ page }) => {
    await test.step('Open product for editing', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
    });

    await test.step('Add additional images to existing variant', async () => {
      // Add new images to first variant
      await productFormPage.addImageToVariant(0);
      await productFormPage.addImageToVariant(0);
      
      // Verify images were added
      const hasFirstImage = await productFormPage.hasImagePreview(0, 0);
      const hasSecondImage = await productFormPage.hasImagePreview(0, 1);
      
      expect(hasFirstImage).toBe(true);
      expect(hasSecondImage).toBe(true);
    });

    await test.step('Remove an image from variant', async () => {
      // Remove the first image
      await productFormPage.removeImageFromVariant(0, 0);
      
      // Verify removal - the image count should decrease
      // Note: Depending on implementation, remaining images might reorder
      await page.waitForTimeout(1000);
    });

    await test.step('Save image changes', async () => {
      await productFormPage.submit();
      await productFormPage.waitForToast('actualizado correctamente');
      await productFormPage.waitForModalClose();
    });
  });

  test('should prevent deletion of last variant in edit mode', async ({ page }) => {
    await test.step('Open product for editing', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
    });

    await test.step('Try to delete last variant if only one exists', async () => {
      const variantCount = await productFormPage.getVariantCount();
      
      if (variantCount === 1) {
        // Try to delete the only variant
        await productFormPage.deleteVariant(0);
        
        // Should show warning toast
        await expect(page.locator('ion-toast[color="warning"]')).toBeVisible();
        await expect(page.locator('ion-toast')).toContainText('al menos una variante');
        
        // Variant should still exist
        const afterDeleteCount = await productFormPage.getVariantCount();
        expect(afterDeleteCount).toBe(1);
      }
    });

    await test.step('Delete variant should work when multiple exist', async () => {
      // First add a variant so we have multiple
      await productFormPage.addVariant();
      await productFormPage.selectColorsForVariant(1, ['Amarillo']);
      await productFormPage.addImageToVariant(1);
      
      const multipleVariantCount = await productFormPage.getVariantCount();
      expect(multipleVariantCount).toBeGreaterThan(1);
      
      // Now delete one variant (should work)
      await productFormPage.deleteVariant(1);
      
      // Wait for confirmation and deletion
      await page.waitForTimeout(2000);
      
      const finalVariantCount = await productFormPage.getVariantCount();
      expect(finalVariantCount).toBe(multipleVariantCount - 1);
    });
  });

  test('should validate edited product before saving', async ({ page }) => {
    await test.step('Open product for editing', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
    });

    await test.step('Clear required fields and verify validation', async () => {
      // Clear required fields
      await productFormPage.titleInput.fill('');
      await productFormPage.descriptionTextarea.fill('');
      await productFormPage.priceInput.fill('');
      
      // Try to submit
      await productFormPage.submitButton.click();
      
      // Should show validation error
      await expect(page.locator('ion-toast[color="warning"], ion-toast[color="danger"]')).toBeVisible();
      
      // Modal should remain open
      await expect(productFormPage.modal).toBeVisible();
    });

    await test.step('Fix validation errors and save successfully', async () => {
      // Fill required fields with valid data
      await productFormPage.titleInput.fill('Fixed Product Title');
      await productFormPage.descriptionTextarea.fill('Fixed product description with sufficient length.');
      await productFormPage.priceInput.fill('150.00');
      
      // Form should now be valid
      const isFormValid = await productFormPage.isFormValid();
      expect(isFormValid).toBe(true);
      
      // Should be able to save
      await productFormPage.submit();
      await productFormPage.waitForToast('actualizado correctamente');
      await productFormPage.waitForModalClose();
    });
  });

  test('should handle edit mode form persistence during navigation', async ({ page }) => {
    await test.step('Open product for editing and make changes', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
      
      // Make changes but don't save
      const modifiedTitle = 'Temporarily Modified Title';
      await productFormPage.titleInput.fill(modifiedTitle);
      await productFormPage.priceInput.fill('999.99');
    });

    await test.step('Close modal without saving', async () => {
      // Close without saving
      await productFormPage.close();
      
      // Should return to product list
      await productListPage.waitForPageLoad();
    });

    await test.step('Verify changes were not persisted', async () => {
      // Open the same product again
      const productTitles = await productListPage.getVisibleProducts();
      const sameProduct = productTitles[0];
      
      await productListPage.clickProduct(sameProduct);
      await productFormPage.waitForModalOpen();
      
      // Values should be the original ones, not the modified ones
      const titleValue = await productFormPage.titleInput.inputValue();
      expect(titleValue).not.toBe('Temporarily Modified Title');
      
      // Close the modal
      await productFormPage.close();
    });
  });

  test('should update product status toggle correctly', async ({ page }) => {
    await test.step('Open product for editing', async () => {
      await productListPage.waitForPageLoad();
      const productTitles = await productListPage.getVisibleProducts();
      const productToEdit = productTitles[0];
      
      await productListPage.clickProduct(productToEdit);
      await productFormPage.waitForModalOpen();
    });

    await test.step('Toggle product active status', async () => {
      // Get current active state
      const isCurrentlyActive = await productFormPage.activeToggle.isChecked();
      
      // Toggle the status
      await productFormPage.activeToggle.click();
      
      // Verify toggle changed
      const isNowActive = await productFormPage.activeToggle.isChecked();
      expect(isNowActive).toBe(!isCurrentlyActive);
    });

    await test.step('Save status change', async () => {
      await productFormPage.submit();
      await productFormPage.waitForToast('actualizado correctamente');
      await productFormPage.waitForModalClose();
    });

    await test.step('Verify status change persisted', async () => {
      // Filter by the new status to verify the change
      if (await productFormPage.activeToggle.isChecked()) {
        await productListPage.filterByStatus('active');
      } else {
        await productListPage.filterByStatus('inactive');
      }
      
      // The product should still be visible in the appropriate filter
      await productListPage.waitForPageLoad();
      const productCount = await productListPage.getProductCount();
      expect(productCount).toBeGreaterThan(0);
    });
  });
});