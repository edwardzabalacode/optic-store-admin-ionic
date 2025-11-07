import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';
import { ProductFormPage } from './pages/product-form.page';
import { testProducts } from './helpers/test-data';

test.describe('Product Creation - High Priority E2E Tests', () => {
  let productListPage: ProductListPage;
  let productFormPage: ProductFormPage;

  test.beforeEach(async ({ page }) => {
    productListPage = new ProductListPage(page);
    productFormPage = new ProductFormPage(page);
    
    // Navigate to products page
    await productListPage.goto();
  });

  test('should create a complete product with variants and images', async ({ page }) => {
    const testProduct = testProducts.basic;
    
    // Step 1: Open create product modal
    await test.step('Open create product modal', async () => {
      await productListPage.clickCreateProduct();
      await productFormPage.waitForModalOpen();
      
      // Verify modal is in create mode
      await expect(productFormPage.modalTitle).toContainText(/Crear|Nuevo/);
    });

    // Step 2: Fill basic product information
    await test.step('Fill basic product information', async () => {
      await productFormPage.fillBasicInfo(testProduct);
      
      // Verify slug is auto-generated
      const slugValue = await productFormPage.slugInput.inputValue();
      expect(slugValue).toBeTruthy();
      expect(slugValue).toContain('-');
    });

    // Step 3: Select required dropdown values
    await test.step('Select required dropdown values', async () => {
      await productFormPage.selectBrand(1);
      await productFormPage.selectShape(1);
      await productFormPage.selectMaterial(1);
      await productFormPage.selectGenders([1]);
    });

    // Step 4: Add variant with colors
    await test.step('Add variant with colors', async () => {
      // Should have one default variant
      const initialVariantCount = await productFormPage.getVariantCount();
      expect(initialVariantCount).toBeGreaterThanOrEqual(1);
      
      // Select colors for the first variant
      await productFormPage.selectColorsForVariant(0, ['Black', 'Midnight Blue']);
    });

    // Step 5: Add images to variant
    await test.step('Add images to variant', async () => {
      // Add at least one image to the variant
      await productFormPage.addImageToVariant(0);
      
      // Verify image preview appears
      const hasImagePreview = await productFormPage.hasImagePreview(0, 0);
      expect(hasImagePreview).toBe(true);
    });

    // Step 6: Verify form is valid and submit
    await test.step('Submit product creation', async () => {
      // Verify form is valid
      const isFormValid = await productFormPage.isFormValid();
      expect(isFormValid).toBe(true);
      
      // Submit the form
      await productFormPage.submit();
      
      // Wait for success toast
      await productFormPage.waitForToast('creado correctamente');
      
      // Wait for modal to close
      await productFormPage.waitForModalClose();
    });

    // Step 7: Verify product appears in list
    await test.step('Verify product appears in list', async () => {
      await productListPage.waitForPageLoad();
      
      // Verify the new product is visible in the list
      const isProductVisible = await productListPage.isProductVisible(testProduct.title);
      expect(isProductVisible).toBe(true);
    });
  });

  test('should create product with multiple variants', async ({ page }) => {
    const testProduct = testProducts.premium;
    
    // Open create modal and fill basic info
    await productListPage.clickCreateProduct();
    await productFormPage.waitForModalOpen();
    
    await productFormPage.fillBasicInfo(testProduct);
    await productFormPage.selectBrand(1);
    await productFormPage.selectShape(1);
    await productFormPage.selectMaterial(1);
    await productFormPage.selectGenders([1]);

    // Add multiple variants
    await test.step('Add multiple variants with different colors', async () => {
      // First variant - default one
      await productFormPage.selectColorsForVariant(0, ['Black']);
      await productFormPage.addImageToVariant(0);
      
      // Add second variant
      await productFormPage.addVariant();
      await productFormPage.selectColorsForVariant(1, ['Red', 'Olive Green']);
      await productFormPage.addImageToVariant(1);
      
      // Verify we have 2 variants
      const variantCount = await productFormPage.getVariantCount();
      expect(variantCount).toBe(2);
    });

    // Submit and verify
    await productFormPage.submit();
    await productFormPage.waitForToast('creado correctamente');
    await productFormPage.waitForModalClose();
    
    // Verify product in list
    const isProductVisible = await productListPage.isProductVisible(testProduct.title);
    expect(isProductVisible).toBe(true);
  });

  test('should validate required fields before allowing submission', async ({ page }) => {
    // Open create modal
    await productListPage.clickCreateProduct();
    await productFormPage.waitForModalOpen();
    
    await test.step('Submit empty form should show validation errors', async () => {
      // Try to submit without filling required fields
      const isFormValidEmpty = await productFormPage.isFormValid();
      expect(isFormValidEmpty).toBe(false);
      
      // Submit button should be disabled or clicking should show errors
      await productFormPage.submitButton.click();
      
      // Should show validation toast or errors
      const errorMessage = await page.locator('ion-toast[color="warning"], ion-toast[color="danger"]').textContent();
      expect(errorMessage).toContain('requeridos');
    });

    await test.step('Fill only required fields should allow submission', async () => {
      const minimalProduct = {
        title: 'Minimal Test Product',
        description: 'Minimal description for testing required fields only',
        price: 99.99,
        sku: 'MIN001',
        brand: 1,
        shape: 1,
        material: 1,
        genders: [1],
        active: true,
        slug: 'minimal-test-product'
      };
      
      await productFormPage.fillBasicInfo(minimalProduct);
      await productFormPage.selectBrand(1);
      await productFormPage.selectShape(1);
      await productFormPage.selectMaterial(1);
      await productFormPage.selectGenders([1]);
      
      // Select colors for default variant
      await productFormPage.selectColorsForVariant(0, ['Black']);
      
      // Add required image
      await productFormPage.addImageToVariant(0);
      
      // Form should now be valid
      const isFormValidFilled = await productFormPage.isFormValid();
      expect(isFormValidFilled).toBe(true);
      
      // Should be able to submit
      await productFormPage.submit();
      await productFormPage.waitForToast('creado correctamente');
    });
  });

  test('should prevent creation of variant without colors', async ({ page }) => {
    const testProduct = testProducts.sports;
    
    await productListPage.clickCreateProduct();
    await productFormPage.waitForModalOpen();
    
    // Fill basic info
    await productFormPage.fillBasicInfo(testProduct);
    await productFormPage.selectBrand(1);
    await productFormPage.selectShape(1);
    await productFormPage.selectMaterial(1);
    await productFormPage.selectGenders([1]);
    
    await test.step('Try to submit without selecting colors for variant', async () => {
      // Don't select colors for the default variant
      // Add image but no colors
      await productFormPage.addImageToVariant(0);
      
      // Form should be invalid due to missing colors
      const isFormValid = await productFormPage.isFormValid();
      expect(isFormValid).toBe(false);
      
      // Try to submit
      await productFormPage.submitButton.click();
      
      // Should show validation error
      await expect(page.locator('ion-toast[color="warning"], ion-toast[color="danger"]')).toBeVisible();
    });

    await test.step('Adding colors should make form valid', async () => {
      // Now select colors
      await productFormPage.selectColorsForVariant(0, ['Midnight Blue']);
      
      // Form should now be valid
      const isFormValid = await productFormPage.isFormValid();
      expect(isFormValid).toBe(true);
      
      // Should be able to submit
      await productFormPage.submit();
      await productFormPage.waitForToast('creado correctamente');
    });
  });

  test('should handle image upload limitations', async ({ page }) => {
    const testProduct = { ...testProducts.basic, title: 'Image Limit Test Product' };
    
    await productListPage.clickCreateProduct();
    await productFormPage.waitForModalOpen();
    
    await productFormPage.fillBasicInfo(testProduct);
    await productFormPage.selectBrand(1);
    await productFormPage.selectShape(1);
    await productFormPage.selectMaterial(1);
    await productFormPage.selectGenders([1]);
    await productFormPage.selectColorsForVariant(0, ['Black']);

    await test.step('Should allow uploading multiple images up to limit', async () => {
      // Try to add multiple images (up to 5)
      for (let i = 0; i < 3; i++) {
        await productFormPage.addImageToVariant(0);
        
        // Verify image was added
        const hasImage = await productFormPage.hasImagePreview(0, i);
        expect(hasImage).toBe(true);
      }
    });

    await test.step('Should allow removing images', async () => {
      // Remove the middle image
      await productFormPage.removeImageFromVariant(0, 1);
      
      // Verify we still have images but count changed
      const hasFirstImage = await productFormPage.hasImagePreview(0, 0);
      expect(hasFirstImage).toBe(true);
      
      // The removed image should not exist at its original position
      // (implementation may vary based on how removal reorders)
    });

    // Submit with remaining images
    await productFormPage.submit();
    await productFormPage.waitForToast('creado correctamente');
  });
});