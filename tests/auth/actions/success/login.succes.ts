import { type Page } from '@playwright/test';
import { LoginSteps } from '../../steps/loginSteps';
import { validCredentials, expectedMessages } from '../../fixtures/loginData';

/**
 * Acción: Login Exitoso
 * Este callback realiza el flujo completo de autenticación y 
 * valida que el usuario llegue a la zona segura.
 */
export const loginSuccessAction = async ({ page }: { page: Page }): Promise<void> => {
  // Importar LoginPage aquí (se puede refactorizar con fixtures)
  const { LoginPage } = await import('../../pages/LoginPage');
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);

  // Ejecutar pasos
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
  await loginSteps.thenUserShouldBeOnSecurePage();
  await loginSteps.thenUserShouldSeeSuccessMessage(expectedMessages.success);
};