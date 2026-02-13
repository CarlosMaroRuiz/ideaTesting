import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';

/**
 * Page Object Model para la página de Login
 * Centraliza todos los locators y acciones relacionadas con login
 */
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ====== LOCATORS ======
  private get usernameInput() {
    return this.page.getByLabel('Username');
  }

  private get passwordInput() {
    return this.page.getByLabel('Password');
  }

  private get loginButton() {
    return this.page.getByRole('button', { name: /login/i });
  }

  private get flashBanner() {
    return this.page.locator('#flash');
  }

  // ====== ACCIONES ======
  async navigate() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  // ====== VALIDACIONES ======
  async expectSuccessMessage(expectedText: string) {
    await expect(this.flashBanner).toBeVisible();
    await expect(this.flashBanner).toContainText(expectedText);
  }

  async expectErrorMessage(expectedText: string) {
    await expect(this.flashBanner).toContainText(expectedText);
  }

  async expectSecurePageUrl() {
    await expect(this.page).toHaveURL(/.*secure/);
  }
}
