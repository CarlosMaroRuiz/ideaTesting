import { type Page } from '@playwright/test';
import { LoginSteps } from '../../steps/loginSteps';
import { invalidCredentials, expectedMessages } from '../../fixtures/loginData';

/**
 * Acción: Login Fallido
 * Útil para probar escenarios de error (Negative Testing)
 */
export const loginFailureAction = async ({ page }: { page: Page }): Promise<void> => {
  // Importar LoginPage aquí (se puede refactorizar con fixtures)
  const { LoginPage } = await import('../../pages/LoginPage');
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);

  // Ejecutar pasos
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(invalidCredentials.username, invalidCredentials.password);
  await loginSteps.thenUserShouldSeeErrorMessage(expectedMessages.error);
};