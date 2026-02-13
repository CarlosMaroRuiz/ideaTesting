import { test as base } from '@playwright/test';
import { LoginPage } from '../auth/pages/LoginPage';
import { LoginSteps } from '../auth/steps/loginSteps';

/**
 * Fixtures personalizados para autenticación
 * Proporciona instancias de LoginPage y LoginSteps listas para usar
 */
type AuthFixtures = {
  loginPage: LoginPage;
  loginSteps: LoginSteps;
};

export const test = base.extend<AuthFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  loginSteps: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    const steps = new LoginSteps(loginPage);
    await use(steps);
  },
});

export { expect } from '@playwright/test';
