import { LoginPage } from '../pages/LoginPage';
import { logger } from '../../utils/logger';

/**
 * Login Steps - Patrón Gherkin-like (BDD)
 * Proporciona métodos con nombres descriptivos (Given, When, Then)
 * para mayor legibilidad de los tests
 */
export class LoginSteps {
  constructor(private loginPage: LoginPage) {}

  // ====== GIVEN (Precondiciones) ======
  async givenUserIsOnLoginPage() {
    logger.step('Usuario navega a la página de login');
    await this.loginPage.navigate();
  }

  // ====== WHEN (Acciones) ======
  async whenUserLogsInWith(username: string, password: string) {
    logger.step(`Usuario intenta login con usuario: ${username}`);
    await this.loginPage.login(username, password);
  }

  // ====== THEN (Validaciones) ======
  async thenUserShouldSeeSuccessMessage(message: string) {
    logger.step('Validando que aparezca el mensaje de éxito');
    await this.loginPage.expectSuccessMessage(message);
    logger.success('Mensaje de éxito validado correctamente');
  }

  async thenUserShouldBeOnSecurePage() {
    logger.step('Validando que el usuario esté en la página segura');
    await this.loginPage.expectSecurePageUrl();
    logger.success('Usuario está en la página segura');
  }

  async thenUserShouldSeeErrorMessage(message: string) {
    logger.step('Validando que aparezca el mensaje de error');
    await this.loginPage.expectErrorMessage(message);
    logger.success('Mensaje de error validado correctamente');
  }
}
