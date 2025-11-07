import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';

test.describe('Debug Product Form', () => {
  test('should debug product creation modal structure', async ({ page }) => {
    const productListPage = new ProductListPage(page);
    
    await test.step('Navigate to products and open modal', async () => {
      await productListPage.goto();
      await productListPage.waitForPageLoad();
      
      console.log('Current URL:', page.url());
      
      // Click create product button
      await productListPage.createProductButton.click();
      
      // Wait for modal to appear
      await page.waitForTimeout(3000);
      await page.screenshot({ path: 'debug-modal-opened.png' });
    });

    await test.step('Analyze modal structure', async () => {
      // Check modal exists
      const modalCount = await page.locator('ion-modal').count();
      console.log('Ion modals found:', modalCount);
      
      // Check various form elements
      const formCount = await page.locator('ion-modal form').count();
      console.log('Forms in modal:', formCount);
      
      // Check title input variations
      const titleInputs = [
        'ion-modal input[formControlName="title"]',
        'ion-modal ion-input[label*="Título"] input',
        'ion-modal ion-input input',
        'ion-modal app-ui-input input',
        'ion-modal input[type="text"]'
      ];
      
      for (const selector of titleInputs) {
        const count = await page.locator(selector).count();
        console.log(`Selector "${selector}":`, count);
      }
      
      // Check for custom components
      const customComponents = await page.locator('ion-modal app-ui-input').count();
      console.log('Custom app-ui-input components:', customComponents);
      
      // Check select elements
      const selects = await page.locator('ion-modal ion-select').count();
      console.log('Ion select elements:', selects);
      
      // Take final screenshot
      await page.screenshot({ path: 'debug-modal-structure.png' });
      
      // Log modal HTML for debugging
      const modalHTML = await page.locator('ion-modal').innerHTML();
      console.log('Modal HTML structure (first 500 chars):', modalHTML.substring(0, 500));
    });

    await test.step('Test clicking on a select', async () => {
      try {
        // Find and click first select
        const firstSelect = page.locator('ion-modal ion-select').first();
        await firstSelect.click();
        
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'debug-select-opened.png' });
        
        // Check what appeared
        const popoverCount = await page.locator('ion-popover').count();
        const alertCount = await page.locator('ion-alert').count();
        const actionSheetCount = await page.locator('ion-action-sheet').count();
        
        console.log('After select click:');
        console.log('- ion-popover:', popoverCount);
        console.log('- ion-alert:', alertCount);
        console.log('- ion-action-sheet:', actionSheetCount);
        
        // Check for select options
        const selectOptionsCount = await page.locator('ion-select-option').count();
        console.log('- ion-select-option:', selectOptionsCount);
        
        // Check for buttons in overlay
        const overlayButtons = await page.locator('ion-popover button, ion-alert button, ion-action-sheet button').count();
        console.log('- overlay buttons:', overlayButtons);
      } catch (error) {
        console.log('Error testing select:', error);
      }
    });
  });
});