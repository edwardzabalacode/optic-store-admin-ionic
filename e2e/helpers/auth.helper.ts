import { Page, expect } from '@playwright/test';

export class AuthHelper {
  constructor(private page: Page) {}

  async login(email: string = 'opticaldistrictusa@gmail.com', password: string = '12345678') {
    // Navigate to login page
    await this.page.goto('/auth/login');
    
    // Wait for login form to be visible
    await expect(this.page.locator('form')).toBeVisible();
    
    // Fill login form with real credentials using custom components
    // The form uses app-ui-input components, so we need to find the actual input elements inside them
    await this.page.locator('app-ui-input[formControlName="email"] input').fill(email);
    await this.page.locator('app-ui-input[formControlName="password"] input').fill(password);
    
    // Submit form using the custom button component
    await this.page.locator('app-ui-button[type="submit"]').click();
    
    // Wait for navigation to dashboard/tabs
    await this.page.waitForURL(/\/tabs/, { timeout: 10000 });
    
    // Verify we're authenticated by checking for tabs
    await expect(this.page.locator('ion-tab-bar')).toBeVisible({ timeout: 5000 });
  }

  async logout() {
    // Navigate to profile/settings and logout if needed
    // For now, just clear storage and go to login
    await this.page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    
    await this.page.goto('/auth/login');
  }

  async ensureAuthenticated(email?: string, password?: string) {
    // Use real authentication with development server
    const defaultEmail = 'opticaldistrictusa@gmail.com';
    const defaultPassword = '12345678';
    
    await this.login(email || defaultEmail, password || defaultPassword);
  }
  

  async isUserAuthenticated(): Promise<boolean> {
    try {
      // Check current URL
      const url = this.page.url();
      if (url.includes('/auth/login')) {
        return false;
      }

      // Check if tabs are visible (indicates authenticated state)
      const tabsVisible = await this.page.locator('ion-tab-bar').isVisible();
      return tabsVisible;
    } catch {
      return false;
    }
  }

  async waitForAuthRedirect() {
    // Wait for either successful auth (tabs) or auth required (login)
    await Promise.race([
      this.page.waitForSelector('ion-tab-bar', { timeout: 5000 }),
      this.page.waitForSelector('form', { timeout: 5000 })
    ]);
  }
}