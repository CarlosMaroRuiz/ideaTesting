/**
 * Configuración centralizada de la aplicación
 * Contiene variables de entorno y constantes
 */
export const appConfig = {
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  credentials: {
    username: process.env.USER_NAME!,
    password: process.env.PASSWORD!,
  },
  timeouts: {
    short: 5000,
    medium: 10000,
    long: 30000,
  },
  pages: {
    login: '/login',
    secure: '/secure',
  },
};
