import { Page, Locator, expect } from '@playwright/test';
import { TestProduct } from '../helpers/test-data';

export class ProductFormPage {
  readonly page: Page;
  
  // Modal elements
  readonly modal: Locator;
  readonly modalTitle: Locator;
  readonly closeButton: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  
  // Form fields
  readonly titleInput: Locator;
  readonly slugInput: Locator;
  readonly descriptionTextarea: Locator;
  readonly priceInput: Locator;
  readonly skuInput: Locator;
  readonly activeToggle: Locator;
  readonly highlightToggle: Locator;
  
  // Dropdowns
  readonly brandSelect: Locator;
  readonly shapeSelect: Locator;
  readonly materialSelect: Locator;
  readonly gendersSelect: Locator;
  readonly categoriesSelect: Locator;
  
  // Variants section
  readonly variantsSection: Locator;
  readonly addVariantButton: Locator;
  readonly variantCards: Locator;
  readonly deleteVariantButton: (index: number) => Locator;
  
  // Color selection
  readonly selectColorsButton: (variantIndex: number) => Locator;
  readonly colorCheckbox: (colorName: string) => Locator;
  readonly confirmColorsButton: Locator;
  
  // Image upload
  readonly imageUploadArea: (variantIndex: number) => Locator;
  readonly addImageButton: (variantIndex: number) => Locator;
  readonly imagePreview: (variantIndex: number, imageIndex: number) => Locator;
  readonly removeImageButton: (variantIndex: number, imageIndex: number) => Locator;
  readonly fileInput: Locator;
  
  // Validation messages
  readonly errorMessages: Locator;
  readonly fieldError: (fieldName: string) => Locator;
  
  // Loading and feedback
  readonly loadingSpinner: Locator;
  readonly toast: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Modal
    this.modal = page.locator('ion-modal');
    this.modalTitle = page.locator('ion-modal ion-title, ion-modal h1');
    this.closeButton = page.locator('ion-modal ion-button[fill="clear"]:has(ion-icon[name="close"])');
    this.submitButton = page.locator('ion-modal app-ui-button[type="submit"] ion-button, ion-modal ion-button:has-text("Crear Producto"), ion-modal ion-button:has-text("Guardar")');
    this.cancelButton = page.locator('ion-modal ion-button:has-text("Cancelar")');
    
    // Basic form fields - using exact IDs from debug analysis
    this.titleInput = page.locator('ion-modal input[id="ion-input-0"]');
    this.slugInput = page.locator('ion-modal input[id="ion-input-1"]');
    this.descriptionTextarea = page.locator('ion-modal textarea').first();
    this.priceInput = page.locator('ion-modal input[id="ion-input-2"]');
    this.skuInput = page.locator('ion-modal input[id="ion-input-3"]');
    this.activeToggle = page.locator('ion-modal ion-toggle[formControlName="active"]');
    this.highlightToggle = page.locator('ion-modal ion-toggle[formControlName="highlight"]');
    
    // Selects - confirmed working formControlName selectors
    this.brandSelect = page.locator('ion-modal ion-select[formControlName="brand"]');
    this.shapeSelect = page.locator('ion-modal ion-select[formControlName="shape"]');
    this.materialSelect = page.locator('ion-modal ion-select[formControlName="material"]');
    this.gendersSelect = page.locator('ion-modal ion-select[formControlName="genders"]');
    this.categoriesSelect = page.locator('ion-modal ion-select[formControlName="categories"]');
    
    // Variants - confirmed working selectors from debug
    this.variantsSection = page.locator('ion-modal app-product-variants');
    this.addVariantButton = page.locator('ion-modal button:has-text("Agregar Variante"), ion-modal .variants-section button');
    this.variantCards = page.locator('ion-modal .variant-card');
    this.deleteVariantButton = (index: number) => page.locator(`ion-modal .variant-card:nth-child(${index + 1}) button[color="danger"]`);
    
    // Colors - updated selectors based on actual DOM structure (ion-item with button attribute)
    this.selectColorsButton = (variantIndex: number) => page.locator(`ion-modal ion-item:has(h3:has-text("Colores"))`);
    this.colorCheckbox = (colorName: string) => page.locator(`ion-alert [role="checkbox"]:has-text("${colorName}")`);
    this.confirmColorsButton = page.locator('ion-alert button:has-text("Confirmar")');
    
    // Images - simplified selectors
    this.imageUploadArea = (variantIndex: number) => page.locator(`ion-modal .variant-card:nth-child(${variantIndex + 1})`);
    this.addImageButton = (variantIndex: number) => page.locator(`ion-modal .add-image-item:has-text("Agregar imagen")`);
    this.imagePreview = (variantIndex: number, imageIndex: number) => page.locator(`ion-modal img[alt*="Variant image"]`).nth(imageIndex);
    this.removeImageButton = (variantIndex: number, imageIndex: number) => page.locator(`ion-modal .variant-card:nth-child(${variantIndex + 1}) button:has(ion-icon[name="close"])`).nth(imageIndex);
    this.fileInput = page.locator('input[type="file"]');
    
    // Validation and feedback
    this.errorMessages = page.locator('ion-modal ion-note[color="danger"], ion-modal .error-message');
    this.fieldError = (fieldName: string) => page.locator(`ion-modal [formControlName="${fieldName}"] ~ ion-note[color="danger"]`);
    this.loadingSpinner = page.locator('ion-modal ion-spinner');
    this.toast = page.locator('ion-toast');
  }

  async waitForModalOpen() {
    await expect(this.modal).toBeVisible();
    await this.page.waitForLoadState('networkidle');
  }

  async waitForModalClose() {
    await expect(this.modal).toBeHidden({ timeout: 10000 });
  }

  async fillBasicInfo(product: TestProduct) {
    // Fill required basic fields
    await this.titleInput.fill(product.title);
    
    // Wait for slug auto-generation
    await this.page.waitForTimeout(500);
    
    await this.descriptionTextarea.fill(product.description);
    await this.priceInput.fill(product.price.toString());
    await this.skuInput.fill(product.sku);
    
    // Handle active toggle if different from default
    if (!product.active) {
      await this.activeToggle.click();
    }
  }

  async selectBrand(brandIndex: number = 1) {
    await this.brandSelect.click();
    // Wait for select modal to appear
    await this.page.waitForSelector('ion-modal ion-radio');
    await this.page.locator('ion-modal ion-radio').first().click();
  }

  async selectShape(shapeIndex: number = 1) {
    await this.shapeSelect.click();
    await this.page.waitForSelector('ion-modal ion-radio');
    await this.page.locator('ion-modal ion-radio').first().click();
  }

  async selectMaterial(materialIndex: number = 1) {
    await this.materialSelect.click();
    await this.page.waitForSelector('ion-modal ion-radio');
    await this.page.locator('ion-modal ion-radio').first().click();
  }

  async selectGenders(genderIndexes: number[] = [1]) {
    await this.gendersSelect.click();
    
    // Wait for the gender selection modal with ion-checkbox elements
    await this.page.waitForSelector('ion-select-modal ion-checkbox', { timeout: 5000 });
    
    // Select genders by clicking the appropriate ion-checkbox elements
    for (const index of genderIndexes) {
      // Click ion-checkbox by index (0-based)
      await this.page.locator('ion-select-modal ion-checkbox').nth(index - 1).click();
    }
    
    // Close the modal using the Close button
    await this.page.locator('ion-select-modal ion-button:has-text("Close")').click();
  }

  async addVariant() {
    const initialCount = await this.variantCards.count();
    await this.addVariantButton.click();
    
    // Wait for new variant to appear
    await expect(this.variantCards).toHaveCount(initialCount + 1);
  }

  async selectColorsForVariant(variantIndex: number, colorNames: string[]) {
    await this.selectColorsButton(variantIndex).click();
    
    // Wait for color selection dialog
    await this.page.waitForSelector('ion-alert');
    
    // Select colors by clicking the checkbox buttons
    for (const colorName of colorNames) {
      await this.colorCheckbox(colorName).click();
    }
    
    await this.confirmColorsButton.click();
    
    // Wait for dialog to close
    await this.page.waitForSelector('ion-alert', { state: 'hidden' });
  }

  async addImageToVariant(variantIndex: number, imagePath?: string) {
    // Set up file chooser listener BEFORE clicking anything
    const fileChooserPromise = this.page.waitForEvent('filechooser');
    
    // Step 1: Click on "Agregar imagen" button
    await this.addImageButton(variantIndex).click();
    
    // Step 2: Wait for action sheet to appear
    try {
      await this.page.waitForSelector('ion-action-sheet', { timeout: 5000 });
      
      // Step 3: Click "Seleccionar de Galería" 
      await this.page.locator('ion-action-sheet button:has-text("Seleccionar de Galería")').click();
    } catch (error) {
      // If action sheet doesn't appear, the file chooser might trigger directly
      console.log('Action sheet not found, expecting direct file chooser');
    }
    
    // Step 4: Wait for file chooser event (works regardless of DOM structure)
    const fileChooser = await fileChooserPromise;
    
    // Step 5: Create and select file
    if (imagePath) {
      await fileChooser.setFiles(imagePath);
    } else {
      // Create a mock image file for testing
      const mockImage = await this.createMockImageFile();
      await fileChooser.setFiles({
        name: mockImage.name,
        mimeType: mockImage.mimeType,
        buffer: mockImage.buffer
      });
    }
    
    // Step 6: Wait for image to be processed and preview to appear
    await this.page.waitForTimeout(2000);
  }

  async createMockImageFile() {
    // Create a small test image data URL
    const dataUrl = await this.page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(0, 0, 100, 100);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('TEST', 30, 50);
      }
      return canvas.toDataURL();
    });
    
    // Convert data URL to buffer for Playwright
    const base64 = dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');
    
    return {
      name: 'test-image.jpg',
      mimeType: 'image/jpeg',
      buffer: buffer
    };
  }

  async removeImageFromVariant(variantIndex: number, imageIndex: number) {
    await this.removeImageButton(variantIndex, imageIndex).click();
  }

  async deleteVariant(index: number) {
    await this.deleteVariantButton(index).click();
    
    // Handle confirmation dialog if it appears
    const confirmButton = this.page.locator('ion-alert button:has-text("Eliminar")');
    if (await confirmButton.isVisible()) {
      await confirmButton.click();
    }
  }

  async submit() {
    await this.submitButton.click();
    
    // Wait for submission to complete
    await this.page.waitForTimeout(2000);
  }

  async close() {
    await this.closeButton.click();
    await this.waitForModalClose();
  }

  async getFieldErrorMessage(fieldName: string): Promise<string | null> {
    try {
      return await this.fieldError(fieldName).textContent();
    } catch {
      return null;
    }
  }

  async isFormValid(): Promise<boolean> {
    // Check if submit button is enabled
    return await this.submitButton.isEnabled();
  }

  async getVariantCount(): Promise<number> {
    return await this.variantCards.count();
  }

  async hasImagePreview(variantIndex: number, imageIndex: number): Promise<boolean> {
    try {
      await expect(this.imagePreview(variantIndex, imageIndex)).toBeVisible({ timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async waitForToast(expectedMessage?: string) {
    await expect(this.toast).toBeVisible();
    
    if (expectedMessage) {
      await expect(this.toast).toContainText(expectedMessage);
    }
    
    // Wait for toast to disappear
    await expect(this.toast).toBeHidden({ timeout: 5000 });
  }
}