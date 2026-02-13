/**
 * Test data para login
 * Centraliza todos los datos de prueba
 */
export const validCredentials = {
  username: process.env.USER_NAME!,
  password: process.env.PASSWORD!,
};

export const invalidCredentials = {
  username: 'usuario_invalido',
  password: 'password_incorrecto',
};

export const expectedMessages = {
  success: 'You logged into a secure area!',
  error: 'Your username is invalid!',
};
