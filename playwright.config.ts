import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  /* Ejecución en paralelo para ahorrar tiempo */
  fullyParallel: true,
  /* Evita que se suban tests con .only activado al servidor (CI) */
  forbidOnly: !!process.env.CI,
  /* Reintenta los tests si fallan (solo en CI) */
  retries: process.env.CI ? 2 : 0,
  /* Controla cuántos navegadores se abren a la vez */
  workers: process.env.CI ? 1 : undefined,
  /* Reportero visual en HTML */
  reporter: 'html',

  use: {
    /* URL  .env */
    baseURL: process.env.BASE_URL,
    
    /* Captura trazas siempre para poder debugear visualmente */
    trace: 'on',
    
    /* Captura video solo cuando un test falla */
    video: 'on-first-retry',
    
    /* Captura screenshot si el test falla */
    screenshot: 'only-on-failure',
  },

  /* Matriz de navegadores y dispositivos (Los 3 Agentes + Móviles) */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Test en dispositivos móviles (Emulación) */
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },

    /* Navegadores comerciales con canal específico */
    {
      name: 'Microsoft Edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge' },
    },
    {
      name: 'Google Chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
});