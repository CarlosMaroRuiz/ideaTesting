import { test, expect } from '../fixtures/auth.fixture';
import { validCredentials, invalidCredentials, expectedMessages } from './fixtures/loginData';

test('Debe permitir el acceso con credenciales válidas', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
  await loginSteps.thenUserShouldBeOnSecurePage();
  await loginSteps.thenUserShouldSeeSuccessMessage(expectedMessages.success);
});

test('Debe denegar el acceso con credenciales inválidas', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(invalidCredentials.username, invalidCredentials.password);
  await loginSteps.thenUserShouldSeeErrorMessage(expectedMessages.error);
});