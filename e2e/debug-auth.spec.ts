import { test, expect } from '@playwright/test';
import { AuthHelper } from './helpers/auth.helper';

test.describe('Debug Authentication - Real Login', () => {
  test('should debug real authentication flow', async ({ page }) => {
    const authHelper = new AuthHelper(page);
    
    await test.step('1. Navigate to login page', async () => {
      await page.goto('/auth/login');
      console.log('Current URL after goto /auth/login:', page.url());
      
      // Take screenshot to see login form
      await page.screenshot({ path: 'debug-login-form.png' });
      
      // Check login form elements with correct selectors
      const form = await page.locator('form').count();
      const emailComponent = await page.locator('app-ui-input[formControlName="email"]').count();
      const passwordComponent = await page.locator('app-ui-input[formControlName="password"]').count();
      const emailInput = await page.locator('app-ui-input[formControlName="email"] input').count();
      const passwordInput = await page.locator('app-ui-input[formControlName="password"] input').count();
      const submitButton = await page.locator('app-ui-button[type="submit"]').count();
      
      console.log('Login form elements:');
      console.log('- form:', form);
      console.log('- email component:', emailComponent);
      console.log('- password component:', passwordComponent);
      console.log('- email input:', emailInput);
      console.log('- password input:', passwordInput);
      console.log('- submit button:', submitButton);
    });

    await test.step('2. Perform real login', async () => {
      try {
        await authHelper.login('opticaldistrictusa@gmail.com', '12345678');
        console.log('Real login successful');
        
        // Take screenshot after login
        await page.screenshot({ path: 'debug-after-login.png' });
      } catch (error) {
        console.log('Login failed:', error);
        await page.screenshot({ path: 'debug-login-failed.png' });
        throw error;
      }
    });

    await test.step('3. Navigate to products page', async () => {
      await page.goto('/tabs/products');
      console.log('Current URL after goto /tabs/products:', page.url());
      
      // Take screenshot
      await page.screenshot({ path: 'debug-products-page.png' });
      
      // Wait and check what elements exist
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
    });

    await test.step('4. Check products page elements', async () => {
      // Check for various possible elements
      const ionApp = await page.locator('ion-app').count();
      const ionTabs = await page.locator('ion-tabs').count();  
      const ionTabBar = await page.locator('ion-tab-bar').count();
      const ionContent = await page.locator('ion-content').count();
      const searchbar = await page.locator('ion-searchbar').count();
      const loginForm = await page.locator('form').count();
      
      console.log('Elements found on products page:');
      console.log('- ion-app:', ionApp);
      console.log('- ion-tabs:', ionTabs);
      console.log('- ion-tab-bar:', ionTabBar);
      console.log('- ion-content:', ionContent);
      console.log('- ion-searchbar:', searchbar);
      console.log('- login forms:', loginForm);
      
      // Check if we successfully reached products page
      if (searchbar > 0 && ionTabs > 0) {
        console.log('SUCCESS: Products page loaded correctly with real auth');
      } else {
        console.log('Products page may not have loaded correctly');
      }
      
      // Take final screenshot
      await page.screenshot({ path: 'debug-final-products.png', fullPage: true });
    });
  });
});