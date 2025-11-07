import { test, expect } from '@playwright/test';
import { ProductListPage } from './pages/product-list.page';

test.describe('Complete Product Form Debug', () => {
  test('should analyze ALL form elements and their exact selectors', async ({ page }) => {
    const productListPage = new ProductListPage(page);
    
    await test.step('Open product form modal', async () => {
      await productListPage.goto();
      await productListPage.waitForPageLoad();
      await productListPage.createProductButton.click();
      await page.waitForTimeout(3000);
      console.log('=== MODAL OPENED ===');
    });

    await test.step('Analyze ALL input fields', async () => {
      console.log('\n=== INPUT FIELDS ANALYSIS ===');
      
      // Get all inputs and their attributes
      const inputs = await page.locator('ion-modal input').all();
      for (let i = 0; i < inputs.length; i++) {
        const input = inputs[i];
        const type = await input.getAttribute('type');
        const placeholder = await input.getAttribute('placeholder');
        const id = await input.getAttribute('id');
        const name = await input.getAttribute('name');
        const formControlName = await input.getAttribute('formControlName');
        
        console.log(`Input ${i}:`, {
          type, placeholder, id, name, formControlName,
          selector: `input[id="${id}"]`
        });
      }
    });

    await test.step('Analyze ALL select fields', async () => {
      console.log('\n=== SELECT FIELDS ANALYSIS ===');
      
      const selects = await page.locator('ion-modal ion-select').all();
      for (let i = 0; i < selects.length; i++) {
        const select = selects[i];
        const formControlName = await select.getAttribute('formControlName');
        const placeholder = await select.getAttribute('placeholder');
        const id = await select.getAttribute('id');
        const ariaLabel = await select.getAttribute('aria-label');
        
        console.log(`Select ${i}:`, {
          formControlName, placeholder, id, ariaLabel,
          selector: formControlName ? `ion-select[formControlName="${formControlName}"]` : `ion-select:nth-child(${i + 1})`
        });
      }
    });

    await test.step('Test first select interaction', async () => {
      console.log('\n=== TESTING FIRST SELECT ===');
      
      const firstSelect = page.locator('ion-modal ion-select').first();
      console.log('Clicking first select...');
      await firstSelect.click();
      await page.waitForTimeout(2000);
      
      // Check all possible overlay elements
      const overlayElements = [
        'ion-popover',
        'ion-alert', 
        'ion-action-sheet',
        'ion-select-option'
      ];
      
      for (const element of overlayElements) {
        const count = await page.locator(element).count();
        console.log(`${element}:`, count);
        
        if (count > 0) {
          // Get first few options for debugging
          const options = await page.locator(`${element}`).all();
          for (let i = 0; i < Math.min(3, options.length); i++) {
            const text = await options[i].textContent();
            const value = await options[i].getAttribute('value');
            console.log(`  Option ${i}:`, { text: text?.trim(), value });
          }
        }
      }
      
      // Click first option to close
      const firstOption = page.locator('ion-select-option').first();
      if (await firstOption.isVisible()) {
        await firstOption.click();
        console.log('Clicked first option to close select');
      }
      
      await page.waitForTimeout(1000);
    });

    await test.step('Analyze textarea fields', async () => {
      console.log('\n=== TEXTAREA FIELDS ANALYSIS ===');
      
      const textareas = await page.locator('ion-modal textarea, ion-modal ion-textarea').all();
      for (let i = 0; i < textareas.length; i++) {
        const textarea = textareas[i];
        const placeholder = await textarea.getAttribute('placeholder');
        const formControlName = await textarea.getAttribute('formControlName');
        const rows = await textarea.getAttribute('rows');
        
        console.log(`Textarea ${i}:`, {
          placeholder, formControlName, rows,
          selector: `textarea:nth-child(${i + 1})`
        });
      }
    });

    await test.step('Analyze toggle fields', async () => {
      console.log('\n=== TOGGLE FIELDS ANALYSIS ===');
      
      const toggles = await page.locator('ion-modal ion-toggle').all();
      for (let i = 0; i < toggles.length; i++) {
        const toggle = toggles[i];
        const formControlName = await toggle.getAttribute('formControlName');
        const checked = await toggle.getAttribute('aria-checked');
        const slot = await toggle.getAttribute('slot');
        
        console.log(`Toggle ${i}:`, {
          formControlName, checked, slot,
          selector: formControlName ? `ion-toggle[formControlName="${formControlName}"]` : `ion-toggle:nth-child(${i + 1})`
        });
      }
    });

    await test.step('Analyze button fields', async () => {
      console.log('\n=== BUTTON FIELDS ANALYSIS ===');
      
      const buttons = await page.locator('ion-modal ion-button, ion-modal button').all();
      for (let i = 0; i < Math.min(10, buttons.length); i++) { // Limit to first 10 buttons
        const button = buttons[i];
        const text = await button.textContent();
        const type = await button.getAttribute('type');
        const color = await button.getAttribute('color');
        const fill = await button.getAttribute('fill');
        
        console.log(`Button ${i}:`, {
          text: text?.trim(), type, color, fill
        });
      }
    });

    await test.step('Analyze variant/image sections', async () => {
      console.log('\n=== VARIANT/IMAGE SECTIONS ===');
      
      // Look for variant-related elements
      const variantSelectors = [
        'app-product-variants',
        '.variant-card',
        '.variant-item',
        '.variants-section',
        'app-image-upload'
      ];
      
      for (const selector of variantSelectors) {
        const count = await page.locator(`ion-modal ${selector}`).count();
        console.log(`${selector}:`, count);
      }
      
      // Look for any sections that might contain variants
      const sections = await page.locator('ion-modal ion-card, ion-modal .form-section').all();
      console.log(`Total sections found: ${sections.length}`);
    });

    await test.step('Take final screenshots', async () => {
      await page.screenshot({ path: 'debug-complete-form.png', fullPage: true });
      console.log('\n=== DEBUG COMPLETE ===');
      console.log('Screenshot saved as debug-complete-form.png');
    });
  });
});