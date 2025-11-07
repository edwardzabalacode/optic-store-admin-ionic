import { Page, Locator, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';

export class ProductListPage {
  readonly page: Page;
  readonly authHelper: AuthHelper;
  
  // Main page elements
  readonly createProductButton: Locator;
  readonly searchInput: Locator;
  readonly statusFilter: Locator;
  readonly productCards: Locator;
  readonly loadingSpinner: Locator;
  
  // Product list elements
  readonly productList: Locator;
  readonly productTitle: (title: string) => Locator;
  readonly productPrice: (title: string) => Locator;
  readonly productImage: (title: string) => Locator;
  readonly deleteProductButton: (title: string) => Locator;
  
  // Modal and toast elements
  readonly toast: Locator;
  readonly confirmDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.authHelper = new AuthHelper(page);
    
    // Main elements
    this.createProductButton = page.locator('ion-button.add-button, ion-button:has-text("Crear Producto")');
    this.searchInput = page.locator('ion-searchbar input');
    this.statusFilter = page.locator('ion-segment');
    this.productCards = page.locator('ion-item:not([button="false"])');
    this.loadingSpinner = page.locator('ion-skeleton-text');
    
    // Product list
    this.productList = page.locator('ion-content');
    this.productTitle = (title: string) => page.locator(`ion-item[button] ion-label h2:text("${title}")`);
    this.productPrice = (title: string) => page.locator(`ion-card:has(ion-label:has-text("${title}")) ion-text, .price`);
    this.productImage = (title: string) => page.locator(`ion-card:has(ion-label:has-text("${title}")) img`);
    this.deleteProductButton = (title: string) => page.locator(`ion-card:has(ion-label:has-text("${title}")) ion-button[color="danger"], ion-item:has-text("${title}") ion-button:has(ion-icon[name="trash"])`);
    
    // Modals and feedback
    this.toast = page.locator('ion-toast, .toast');
    this.confirmDialog = page.locator('ion-alert, .alert');
    this.confirmDeleteButton = page.locator('ion-alert button:has-text("Eliminar"), button[role="destructive"]');
    this.cancelDeleteButton = page.locator('ion-alert button:has-text("Cancelar"), button[role="cancel"]');
  }

  async goto() {
    // Ensure user is authenticated first
    await this.authHelper.ensureAuthenticated();
    
    // Navigate to products page via tabs structure
    await this.page.goto('/tabs/products');
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    // Wait for the page to be loaded and products to be visible
    await expect(this.page.locator('ion-content')).toBeVisible();
    
    // Wait for loading to finish
    await this.page.waitForLoadState('networkidle');
    
    // If there's a loading spinner, wait for it to disappear
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 5000 });
    } catch {
      // Loading spinner might not exist, continue
    }
  }

  async clickCreateProduct() {
    await this.createProductButton.click();
    
    // Wait for modal to appear
    await this.page.waitForSelector('ion-modal, .modal', { timeout: 10000 });
  }

  async searchProduct(searchTerm: string) {
    await this.searchInput.fill(searchTerm);
    
    // Wait for search results to update
    await this.page.waitForTimeout(1000);
  }

  async filterByStatus(status: 'all' | 'active' | 'inactive') {
    // Click on the appropriate segment button
    const segmentButton = this.page.locator(`ion-segment-button[value="${status}"]`);
    await segmentButton.click();
    
    // Wait for filter to apply
    await this.page.waitForTimeout(1000);
  }

  async getProductCount(): Promise<number> {
    await this.waitForPageLoad();
    return await this.productCards.count();
  }

  async isProductVisible(title: string): Promise<boolean> {
    try {
      await expect(this.page.locator(`ion-item[button] ion-label h2:text("${title}")`)).toBeVisible({ timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async clickProduct(title: string) {
    await this.productTitle(title).click();
    
    // Wait for edit modal to appear
    await this.page.waitForSelector('ion-modal, .modal', { timeout: 10000 });
  }

  async deleteProduct(title: string) {
    // First ensure the product is visible
    await expect(this.productTitle(title)).toBeVisible();
    
    // Click delete button
    await this.deleteProductButton(title).click();
    
    // Wait for confirmation dialog
    await expect(this.confirmDialog).toBeVisible();
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
    
    // Wait for deletion to complete
    await this.page.waitForTimeout(2000);
  }

  async cancelDelete() {
    await this.cancelDeleteButton.click();
  }

  async waitForToast(message?: string) {
    await expect(this.toast).toBeVisible();
    
    if (message) {
      await expect(this.toast).toContainText(message);
    }
    
    // Wait for toast to disappear
    await expect(this.toast).toBeHidden({ timeout: 5000 });
  }

  async scrollToLoadMore() {
    // Scroll to bottom to trigger infinite scroll
    await this.page.evaluate(() => {
      const content = document.querySelector('ion-content');
      if (content) {
        content.scrollToBottom();
      }
    });
    
    // Wait for new content to load
    await this.page.waitForTimeout(2000);
  }

  async getVisibleProducts(): Promise<string[]> {
    const productTitles: string[] = [];
    const products = this.page.locator('ion-item[button] ion-label h2');
    const count = await products.count();
    
    for (let i = 0; i < count; i++) {
      const title = await products.nth(i).textContent();
      if (title) {
        productTitles.push(title.trim());
      }
    }
    
    return productTitles;
  }
}