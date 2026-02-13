# Idea para estrucuctura proyectos de Playwright

## Índice
1. [Filosofía General](#filosofía-general)
2. [Estructura de Carpetas](#estructura-de-carpetas)
3. [Responsabilidades por Carpeta](#responsabilidades-por-carpeta)
4. [Patrones y Conceptos Utilizados](#patrones-y-conceptos-utilizados)
   - [Patrón 1: Page Object Model (POM)](#patrón-1-page-object-model-pom)
   - [Patrón 2: Given-When-Then (BDD)](#patrón-2-given-when-then-bdd---behavior-driven-development)
   - [Patrón 3: Fixtures Personalizadas](#patrón-3-fixtures-personalizadas-de-playwright)
   - [Patrón 4: Separación en Capas](#patrón-4-separación-en-capas-layered-architecture)
   - [Patrón 5: Centralización de Configuración](#patrón-5-centralización-de-configuración-y-datos)
5. [Guía de Uso](#guía-de-uso)
6. [Scripts de NPM y Ejecución de Tests](#scripts-de-npm-y-ejecución-de-tests)
7. [Extensión para Nuevas Funcionalidades](#extensión-para-nuevas-funcionalidades)
8. [Ejemplos Prácticos](#ejemplos-prácticos)
9. [Conceptos para Dominar](#conceptos-para-poder-dominar-esta-estructura)
10. [Anti-Patterns](#anti-patterns-lo-que-no-debes-hacer)
11. [Glosario](#glosario-de-terminología)

---

## Filosofía General

La arquitectura está construida sobre tres principios fundamentales:

### 1. Separación de Responsabilidades
Cada componente tiene una única responsabilidad bien definida. Esto facilita el mantenimiento y permite cambios sin afectar otras partes del sistema.

### 2. Reutilización de Código
Los elementos comunes se centralizan (BasePage, Fixtures, Config) para evitar duplicación y garantizar consistencia.

### 3. Legibilidad y Mantenibilidad
Los Tests usan el patrón BDD (Behavior Driven Development) con steps descriptivos que pueden ser entendidos por cualquier persona del equipo.

---

## Estructura de Carpetas

```
tests/
├── core/                          # Clases base y utilidades
│   └── BasePage.ts
├── config/                        # Configuración centralizada
│   └── appConfig.ts
├── utils/                         # Funciones auxiliares
│   └── logger.ts
├── fixtures/                      # Fixtures de Playwright
│   └── auth.fixture.ts
├── auth/                          # Ejemplo: módulo de autenticación
│   ├── pages/                     # Page Objects
│   │   └── LoginPage.ts
│   ├── steps/                     # Steps (Gherkin-like)
│   │   └── loginSteps.ts
│   ├── fixtures/                  # Test data específico del módulo
│   │   └── loginData.ts
│   ├── actions/                   # Acciones reutilizables (legacy, opcional)
│   │   ├── success/
│   │   │   └── login.success.ts
│   │   └── failure/
│   │       └── login.failure.ts
│   └── auth.spec.ts               # Test file
└── ...otros módulos similares
```

---

## Responsabilidades por Carpeta

### tests/core/BasePage.ts

**Responsabilidad:** Proporcionar funcionalidad común a todas las páginas.

**Métodos disponibles:**
- `waitForElement(selector)` - Espera a que un elemento esté present
- `takeScreenshot(name)` - Captura pantalla
- `getCurrentUrl()` - Obtiene URL actual
- `getTitle()` - Obtiene título de página

**Cuándo usarlo:**
Extiende esta clase en todos tus Page Objects para heredar estos métodos.

**Ejemplo:**
```typescript
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }
  // Ahora tienes acceso a waitForElement, takeScreenshot, etc
}
```

---

### tests/config/appConfig.ts

**Responsabilidad:** Centralizar todas las variables de entorno y constantes.

**Qué contiene:**
- URLs base de la aplicación
- Credenciales
- Timeouts
- Rutas de páginas
- Cualquier otra constante global

**Cuándo usarlo:**
- Nunca hardcodees URLs o credenciales en tests
- Siempre importa desde appConfig
- Si necesitas una nueva constante, agrégala aquí

**Ejemplo:**
```typescript
import { appConfig } from '../../config/appConfig';

await page.goto(appConfig.pages.login);
const username = appConfig.credentials.username;
```

---

### tests/utils/logger.ts

**Responsabilidad:** Proporcionar logging consistente para mejor trazabilidad.

**Métodos disponibles:**
- `info(message)` - Información general
- `error(message)` - Errores
- `debug(message)` - Debugging
- `step(message)` - Pasos del test
- `success(message)` - Éxito

**Cuándo usarlo:**
En Steps o acciones importantes para documentar qué está pasando.

**Ejemplo:**
```typescript
import { logger } from '../../utils/logger';

logger.step('Usuario intenta login');
logger.success('Login exitoso');
logger.error('Credenciales inválidas');
```

---

### tests/fixtures/auth.fixture.ts

**Responsabilidad:** Proporcionar instancias preconfiguradas de PageObjects y Steps.

**Fixtures disponibles:**
- `loginPage` - Instancia de LoginPage lista para usar
- `loginSteps` - Instancia de LoginSteps lista para usar

**Cuándo usarlo:**
Importa el fixture `test` de aquí en lugar de `@playwright/test` cuando necesites usar PageObjects o Steps.

**Ejemplo:**
```typescript
import { test } from '../fixtures/auth.fixture';

test('Login test', async ({ loginSteps }) => {
  // loginSteps ya está disponible e inicializado
  await loginSteps.givenUserIsOnLoginPage();
});
```

---

### tests/auth/pages/LoginPage.ts

**Responsabilidad:** Encapsular toda interacción con la página de login.

**Estructura:**
1. **Locators privados** - Selectores centralizados
2. **Acciones** - Métodos que hacen cosas (navigate, login)
3. **Validaciones** - Métodos que verifican estados

**Cuándo usarlo:**
- Cuando necesitas interactuar con la página de login
- Nunca uses selectores directamente en tests
- Siempre pasa por los métodos del Page Object

**Ejemplo:**
```typescript
const loginPage = new LoginPage(page);
await loginPage.navigate();
await loginPage.login('user', 'pass');
await loginPage.expectSuccessMessage('Welcome!');
```

---

### tests/auth/steps/loginSteps.ts

**Responsabilidad:** Proporcionar steps de alto nivel siguiendo patrón Given/When/Then (Gherkin).

**Estructura:**
1. **Given** - Precondiciones (ej: usuario está en página de login)
2. **When** - Acciones (ej: usuario hace login)
3. **Then** - Validaciones (ej: usuario ve mensaje de éxito)

**Cuándo usarlo:**
- En tests principales (*.spec.ts)
- Para código más legible y mantenible
- Los step traducen acciones técnicas a lenguaje de negocio

**Ejemplo:**
```typescript
const steps = new LoginSteps(loginPage);
await steps.givenUserIsOnLoginPage();
await steps.whenUserLogsInWith('user', 'pass');
await steps.thenUserShouldBeOnSecurePage();
```

---

### tests/auth/fixtures/loginData.ts

**Responsabilidad:** Centralizar datos de prueba específicos del módulo.

**Qué contiene:**
- Conjuntos de credenciales
- Mensajes esperados
- Otros datos específicos del módulo

**Cuándo usarlo:**
- Importa datos desde aquí, no los hardcodees
- Mantén los datos próximos al módulo que los usa
- Facilita cambios en datos sin tocar la lógica del test

**Ejemplo:**
```typescript
import { validCredentials, expectedMessages } from './fixtures/loginData';

await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
await loginSteps.thenUserShouldSeeSuccessMessage(expectedMessages.success);
```

---

### tests/auth/auth.spec.ts

**Responsabilidad:** Definir los casos de test usando Steps.

**Estructura esperada:**
- Importar fixtures (test, expect)
- Importar datos e steps necesarios
- Definir tests como secuencias de steps

**Cuándo usarlo:**
- Para cada nueva funcionalidad crea un nuevo spec.ts
- Los spec files son relativamente cortos y legibles
- Usa fixtures para instancias de PageObjects

**Ejemplo:**
```typescript
import { test } from '../fixtures/auth.fixture';
import { validCredentials, expectedMessages } from './fixtures/loginData';

test('Debe permitir login con credenciales válidas', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
  await loginSteps.thenUserShouldBeOnSecurePage();
  await loginSteps.thenUserShouldSeeSuccessMessage(expectedMessages.success);
});
```

---

## Patrones y Conceptos Utilizados

Esta sección explica en detalle cada patrón utilizado en la arquitectura, por qué existen y cómo implementarlos.

### Patrón 1: Page Object Model (POM)

#### Qué es y Por qué lo usamos

**Definición:**
Cada página de la aplicación tiene una clase asociada que encapsula selectores (locators) y acciones específicas de esa página. Los tests nunca acceden directamente a los elementos de la UI.

**Problema que resuelve:**
Sin POM, los selectores están esparcidos por todo el código de tests:

```typescript
// INCORRECTO: Sin POM - Selectores en tests
test('Login', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input#username').fill('user');      // Selector duplicado
  await page.locator('input#password').fill('pass');      // Selector duplicado
  await page.locator('button.login-btn').click();         // Selector duplicado
  
  // Si cambia el selector, hay que actualizar múltiples archivos
});

test('Validar form', async ({ page }) => {
  await page.goto('/login');
  const usernameField = page.locator('input#username');   // Mismo selector otra vez
  const passwordField = page.locator('input#password');   // Mismo selector otra vez
});
```

**Con POM:**
```typescript
// CORRECTO: Con POM - Selectores centralizados
export class LoginPage extends BasePage {
  private get usernameInput() {
    return this.page.locator('input#username');  // Definido una sola vez
  }

  private get passwordInput() {
    return this.page.locator('input#password');  // Definido una sola vez
  }

  private get loginButton() {
    return this.page.locator('button.login-btn');  // Definido una sola vez
  }

  async login(user: string, pass: string) {
    await this.usernameInput.fill(user);
    await this.passwordInput.fill(pass);
    await this.loginButton.click();
  }
}

// Usar en tests
test('Login', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.login('user', 'pass');
});

test('Validar form', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const usernameField = loginPage.usernameInput;  // Reutilizado
});
```

#### Estructura de un Page Object

```typescript
import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';

export class LoginPage extends BasePage {
  // ====== SECCIÓN 1: LOCATORS PRIVADOS ======
  // Todos privados para que solo la clase pueda usarlos
  private get usernameInput() {
    return this.page.getByLabel('Username');
  }

  private get passwordInput() {
    return this.page.getByLabel('Password');
  }

  private get loginButton() {
    return this.page.getByRole('button', { name: /login/i });
  }

  private get errorBanner() {
    return this.page.locator('#error-message');
  }

  // ====== SECCIÓN 2: MÉTODOS DE NAVEGACIÓN ======
  // Para ir a una página específica
  async navigate() {
    await this.page.goto('/login');
  }

  // ====== SECCIÓN 3: MÉTODOS DE ACCIÓN ======
  // Lo que el usuario hace (rellenar, clickear, etc)
  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async enterUsername(username: string) {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  // ====== SECCIÓN 4: MÉTODOS DE VALIDACIÓN ======
  // Verificar estado (assertions)
  async expectErrorMessage(message: string) {
    await expect(this.errorBanner).toContainText(message);
  }

  async expectLoginButtonEnabled() {
    await expect(this.loginButton).toBeEnabled();
  }

  async expectUsernameFieldFocused() {
    await expect(this.usernameInput).toBeFocused();
  }
}
```

#### Beneficios de POM

| Beneficio | Antes (Sin POM) | Después (Con POM) |
|---|---|---|
| Cambio de selector | Buscar y reemplazar en 10 archivos | Cambiar 1 línea en LoginPage |
| Legibilidad | Código técnico y complejo | Lectura clara del flujo |
| Reutilización | Copiar/pegar código | Una línea `loginPage.login()` |
| Mantenimiento | Actualizar múltiples tests | Mantener una clase |
| Testabilidad | Acoplado a UI | Independiente de UI |

---

### Patrón 2: Given-When-Then (BDD - Behavior Driven Development)

#### Qué es y Por qué lo usamos

**Definición:**
Estructura que divide tests en tres partes: condiciones previas (Given), acciones (When), y resultados esperados (Then). Escrito en lenguaje cercano al negocio.

**Beneficio:**
Tests legibles por **cualquiera** del equipo (QA, Product Owner, Developer).

#### Estructura BDD

```
Given:  Precondición o estado inicial
   |
   v
When:   Acción que realiza el usuario
   |
   v
Then:   Resultado o validación esperada
```

**Ejemplo Real:**

```
Given: Usuario está en la página de login
When:  Usuario ingresa email "juan@example.com" y contraseña "password123"
And:   Usuario hace clic en botón Login
Then:  Usuario debe ver mensaje "Login exitoso"
And:   Usuario debe ser redirigido a /dashboard
```

#### Implementación en Steps

```typescript
import { LoginPage } from '../pages/LoginPage';
import { logger } from '../../utils/logger';

export class LoginSteps {
  constructor(private loginPage: LoginPage) {}

  // ====== GIVEN: Precondiciones ======
  async givenUserIsOnLoginPage() {
    logger.step('Given: Usuario está en página de login');
    await this.loginPage.navigate();
    await expect(this.loginPage.usernameInput).toBeVisible();
    logger.success('Precondición lista: usuario en login page');
  }

  async givenUserHasValidCredentials() {
    logger.step('Given: Usuario tiene credenciales válidas guardadas');
    // Podrías cargar credenciales de fixture o base de datos
    logger.success('Credenciales válidas disponibles');
  }

  // ====== WHEN: Acciones ======
  async whenUserLogsInWith(username: string, password: string) {
    logger.step(`When: Usuario intenta login con ${username}`);
    await this.loginPage.login(username, password);
    logger.success('Credenciales enviadas');
  }

  async whenUserClicksForgotPassword() {
    logger.step('When: Usuario hace clic en "Olvidé la contraseña"');
    await this.loginPage.clickForgotPassword();
    logger.success('Navegó a reset password');
  }

  // ====== THEN: Validaciones ======
  async thenUserShouldBeOnDashboard() {
    logger.step('Then: Usuario debe estar en dashboard');
    await expect(this.page).toHaveURL(/\/dashboard/);
    logger.success('Validado: Usuario en dashboard');
  }

  async thenUserShouldSeeErrorMessage(expectedMessage: string) {
    logger.step(`Then: Usuario debe ver "${expectedMessage}"`);
    await this.loginPage.expectErrorMessage(expectedMessage);
    logger.success('Validado: Mensaje de error visible');
  }

  async thenLoginButtonShouldBeDisabled() {
    logger.step('Then: Botón login debe estar deshabilitado');
    await expect(this.loginPage.loginButton).toBeDisabled();
    logger.success('Validado: Botón deshabilitado');
  }
}
```

#### Cómo se ve en Tests

```typescript
import { test } from '../fixtures/auth.fixture';
import { validCredentials, invalidCredentials } from './fixtures/loginData';

test('Happy Path: Login exitoso con credenciales válidas', async ({ loginSteps }) => {
  // GIVEN: Precondición
  await loginSteps.givenUserIsOnLoginPage();

  // WHEN: Acción del usuario
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);

  // THEN: Validaciones (resultados esperados)
  await loginSteps.thenUserShouldBeOnDashboard();
  await loginSteps.thenUserShouldSeeSuccessMessage('Welcome back!');
});

test('Negative Test: Login falla con credenciales inválidas', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(invalidCredentials.username, invalidCredentials.password);
  await loginSteps.thenUserShouldSeeErrorMessage('Invalid credentials');
});

test('Form Validation: No envía si campos están vacíos', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.thenLoginButtonShouldBeDisabled();  // Then sin When
});
```

#### Ventajas de BDD

| Ventaja | Valor |
|---|---|
| Legibilidad | Product Owner puede leer y entender |
| Documentación viva | Tests son documentación ejecutable |
| Comunicación | Alinea dev, QA y business |
| Mantenibilidad | Estructura clara y consistente |
| Debugging | Sabe exactamente qué paso falló |

---

### Patrón 3: Fixtures Personalizadas de Playwright

#### Qué es y Por qué lo usamos

**Definición:**
Sistema de inyección de dependencias de Playwright. Proporciona automáticamente instancias de objetos (PageObjects, Steps, datos) a los tests sin que tengas que instanciarlos.

**Problema sin Fixtures:**

```typescript
// INCORRECTO: Instanciación manual en cada test
test('Login 1', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);
  const loginData = {...};
  
  await loginSteps.givenUserIsOnLoginPage();
});

test('Login 2', async ({ page }) => {
  const loginPage = new LoginPage(page);        // Repetición
  const loginSteps = new LoginSteps(loginPage); // Repetición
  const loginData = {...};                      // Repetición
  
  await loginSteps.givenUserIsOnLoginPage();
});

test('Logout', async ({ page }) => {
  const loginPage = new LoginPage(page);        // Repetición
  const loginSteps = new LoginSteps(loginPage); // Repetición
  
  await loginSteps.whenUserLogsOut();
});
```

#### Con Fixtures

```typescript
// Definir fixture UNA SOLA VEZ
import { test as base } from '@playwright/test';
import { LoginPage } from '../auth/pages/LoginPage';
import { LoginSteps } from '../auth/steps/loginSteps';
import { validCredentials } from '../auth/fixtures/loginData';

type AuthFixtures = {
  loginPage: LoginPage;
  loginSteps: LoginSteps;
  credentials: typeof validCredentials;
};

export const test = base.extend<AuthFixtures>({
  /**
   * Fixture: loginPage
   * Crea una instancia de LoginPage y la proporciona a los tests
   */
  loginPage: async ({ page }, use) => {
    // SETUP: Preparación
    const loginPage = new LoginPage(page);
    
    // USE: El fixture está disponible en el test
    await use(loginPage);
    
    // TEARDOWN: Limpieza (opcional)
    // Aquí podrías limpiar datos, cerrar sesiones, etc
  },

  /**
   * Fixture: loginSteps
   * Depende de loginPage (composición de fixtures)
   */
  loginSteps: async ({ loginPage }, use) => {
    // SETUP
    const steps = new LoginSteps(loginPage);
    
    // USE
    await use(steps);
    
    // TEARDOWN
  },

  /**
   * Fixture: credentials
   * Proporciona datos de prueba
   */
  credentials: async ({}, use) => {
    // No necesita setup, solo expone los datos
    await use(validCredentials);
  },
});

export { expect } from '@playwright/test';
```

#### Usarlo es Automático

```typescript
// Los fixtures se inyectan automáticamente en los parámetros
import { test } from '../fixtures/auth.fixture';

test('Login 1', async ({ loginSteps, credentials }) => {
  // loginSteps y credentials están automáticamente disponibles
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(credentials.username, credentials.password);
});

test('Login 2', async ({ loginSteps, credentials }) => {
  // No necesitas instanciar nada
  await loginSteps.givenUserIsOnLoginPage();
});

test('Logout', async ({ loginPage }) => {
  // Acceso automático a loginPage
  await loginPage.navigate();
});
```

#### Ciclo de vida de un Fixture

```
TEST 1          TEST 2          TEST 3
|               |               |
v               v               v
SETUP        -> SETUP        -> SETUP
(página nueva)  (página nueva)  (página nueva)
|               |               |
v               v               v
USE (test)   -> USE (test)   -> USE (test)
|               |               |
v               v               v
TEARDOWN     -> TEARDOWN     -> TEARDOWN
(cleanup)       (cleanup)       (cleanup)
|               |               |
v               v               v
```

**Importancia:** Cada test obtiene una instancia NUEVA y limpia. Esto evita que tests se afecten entre sí.

#### Composición de Fixtures

Fixtures pueden depender de otros fixtures:

```typescript
export const test = base.extend<Fixtures>({
  // Fixture 1: Independiente
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  // Fixture 2: Depende de Fixture 1
  loginSteps: async ({ loginPage }, use) => {
    const steps = new LoginSteps(loginPage);  // Usa loginPage
    await use(steps);
  },

  // Fixture 3: Depende de Fixture 2 y agrega más
  authenticatedPage: async ({ loginSteps, page }, use) => {
    // Setup: Login automático
    await loginSteps.givenUserIsOnLoginPage();
    await loginSteps.whenUserLogsInWith('user', 'pass');
    
    // Ahora el test tiene una página con usuario autenticado
    await use(page);
  },
});

// Uso
test('Solo para usuarios autenticados', async ({ authenticatedPage }) => {
  // authenticatedPage viene listo con usuario logueado
  await authenticatedPage.goto('/dashboard');
  // ...
});
```

---

### Patrón 4: Separación en Capas (Layered Architecture)

#### Qué es

La aplicación de testing se divide en capas independientes, cada una con responsabilidad específica:

```
┌─────────────── CAPA 1: TESTS ──────────────┐
│  *.spec.ts - Orquestación de alto nivel    │
│                                             │
│  test('Scenario', async ({ loginSteps }) {│
│    await loginSteps.given...()            │
│    await loginSteps.when...()             │
│    await loginSteps.then...()             │
│  })                                        │
└────────────────────┬─────────────────────┘
                     │ Llama a
                     v
┌─────────────── CAPA 2: STEPS ──────────────┐
│  Steps.ts - Traducción de negocio         │
│                                            │
│  async givenUserIsOnLoginPage() {         │
│    await this.loginPage.navigate()        │
│  }                                         │
└────────────────────┬─────────────────────┘
                     │ Usa
                     v
┌───── CAPA 3: PAGE OBJECTS ─────┐
│  LoginPage.ts - Interfaz UI    │
│                                │
│  async login(user, pass) {     │
│    await this.usernameInput    │
│      .fill(user)               │
│  }                             │
└────────────────┬──────────────┘
                 │ Extiende
                 v
┌───── CAPA 4: BASE PAGE ────┐
│  BasePage.ts               │
│  - takeScreenshot()        │
│  - waitForElement()        │
│  - getCurrentUrl()         │
└────────────────┬──────────┘
                 │ Usa
                 v
┌─ CAPA 5: PLAYWRIGHT API ────┐
│  page, expect, locators     │
│  - goto, fill, click        │
│  - expect assertions        │
└────────────────────────────┘
```

#### Reglas de Comunicación entre Capas

```
Dirección válida (hacia abajo):
Tests → Steps → Pages → BasePage → Playwright

Dirección inválida (hacia arriba o lateral):
Tests → Page Objects (NUNCA, siempre via Steps)
Steps → Playwright (NUNCA, siempre via Page Objects)
Page Objects → Steps (NUNCA, separación unidireccional)
```

#### Ejemplo de Violación

```typescript
// ❌ INCORRECTO: Test accede directamente a Page Object
test('Login', async ({ page, loginPage }) => {
  await loginPage.navigate();
  await page.locator('#username').fill('user');  // Violación: acceso directo a UI
});

// ✅ CORRECTO: Test usa Steps
test('Login', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith('user', 'pass');
});
```

---

### Patrón 5: Centralización de Configuración y Datos

#### Configuration Manager

```typescript
// tests/config/appConfig.ts
export const appConfig = {
  // URLs
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  
  // Credenciales (nunca en código, usar .env)
  credentials: {
    admin: {
      username: process.env.ADMIN_USERNAME!,
      password: process.env.ADMIN_PASSWORD!,
    },
  },
  
  // Timeouts
  timeouts: {
    short: 5000,
    medium: 10000,
    long: 30000,
  },
  
  // Rutas
  pages: {
    login: '/login',
    dashboard: '/dashboard',
    secure: '/secure',
  },
};
```

**Uso:**
```typescript
import { appConfig } from '../../config/appConfig';

await page.goto(appConfig.pages.login);
await loginSteps.whenUserLogsInWith(
  appConfig.credentials.admin.username,
  appConfig.credentials.admin.password
);
```

**Beneficios:**
- Un solo lugar para cambiar URLs o credenciales
- Fácil cambiar entre dev, staging, production
- Seguridad: no hardcodear datos sensibles

#### Test Data Fixtures

```typescript
// tests/auth/fixtures/loginData.ts
export const validCredentials = {
  username: process.env.USER_NAME!,
  password: process.env.PASSWORD!,
};

export const invalidCredentials = {
  username: 'usuario_invalido',
  password: 'password_incorrecto',
};

export const testUsers = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'user', password: 'user123', role: 'user' },
  { username: 'guest', password: 'guest123', role: 'guest' },
];
```

**Uso:**
```typescript
import { testUsers } from './fixtures/loginData';

for (const user of testUsers) {
  test(`Login with ${user.role}`, async ({ loginSteps }) => {
    await loginSteps.whenUserLogsInWith(user.username, user.password);
    // ...
  });
}
```

---

## Guía de Uso

### Uso Básico - Ejecutar un Test

```bash
# Ejecutar todos los tests
npm run test

# Ejecutar tests de un módulo específico
npm run test:auth

# Ejecutar en modo UI (recomendado para desarrollo)
npm run test:ui

# Ejecutar en modo headed (ver navegador)
npm run test:auth:headed

# Debugear un test
npm run test:debug
```

---

### Uso de Page Objects

**Paso 1:** Crear un nuevo Page Object

```typescript
// tests/features/pages/RegistroPage.ts
import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';

export class RegistroPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get nombreInput() {
    return this.page.getByLabel('Nombre');
  }

  private get emailInput() {
    return this.page.getByLabel('Email');
  }

  private get registroButton() {
    return this.page.getByRole('button', { name: /registrar/i });
  }

  async navigate() {
    await this.page.goto('/registro');
  }

  async rellenarFormulario(nombre: string, email: string) {
    await this.nombreInput.fill(nombre);
    await this.emailInput.fill(email);
  }

  async clickRegistrar() {
    await this.registroButton.click();
  }

  async expectSuccessMessage(mensaje: string) {
    const banner = this.page.locator('#flash');
    await expect(banner).toContainText(mensaje);
  }
}
```

**Paso 2:** Crear Steps correspondientes

```typescript
// tests/features/steps/registroSteps.ts
import { RegistroPage } from '../pages/RegistroPage';
import { logger } from '../../utils/logger';

export class RegistroSteps {
  constructor(private registroPage: RegistroPage) {}

  async givenUserIsOnRegistroPage() {
    logger.step('Usuario navega a la página de registro');
    await this.registroPage.navigate();
  }

  async whenUserRegistersWithData(nombre: string, email: string) {
    logger.step(`Usuario rellena formulario con: ${nombre}, ${email}`);
    await this.registroPage.rellenarFormulario(nombre, email);
    await this.registroPage.clickRegistrar();
  }

  async thenUserShouldSeeSuccessMessage(mensaje: string) {
    logger.step('Validando mensaje de éxito');
    await this.registroPage.expectSuccessMessage(mensaje);
    logger.success('Registro exitoso');
  }
}
```

**Paso 3:** Crear datos de prueba

```typescript
// tests/features/fixtures/registroData.ts
export const validRegistroData = {
  nombre: 'Juan Pérez',
  email: 'juan@example.com',
};

export const registroMessages = {
  success: 'Registro exitoso',
};
```

**Paso 4:** Crear fixture

```typescript
// tests/fixtures/registro.fixture.ts
import { test as base } from '@playwright/test';
import { RegistroPage } from '../features/pages/RegistroPage';
import { RegistroSteps } from '../features/steps/registroSteps';

type RegistroFixtures = {
  registroPage: RegistroPage;
  registroSteps: RegistroSteps;
};

export const test = base.extend<RegistroFixtures>({
  registroPage: async ({ page }, use) => {
    const registroPage = new RegistroPage(page);
    await use(registroPage);
  },

  registroSteps: async ({ page }, use) => {
    const registroPage = new RegistroPage(page);
    const steps = new RegistroSteps(registroPage);
    await use(steps);
  },
});

export { expect } from '@playwright/test';
```

**Paso 5:** Escribir el test

```typescript
// tests/features/registro.spec.ts
import { test } from '../fixtures/registro.fixture';
import { validRegistroData, registroMessages } from './fixtures/registroData';

test('Debe permitir registro de nuevo usuario', async ({ registroSteps }) => {
  await registroSteps.givenUserIsOnRegistroPage();
  await registroSteps.whenUserRegistersWithData(validRegistroData.nombre, validRegistroData.email);
  await registroSteps.thenUserShouldSeeSuccessMessage(registroMessages.success);
});
```

---

## Scripts de NPM y Ejecución de Tests

Esta sección describe todos los scripts configurados en `package.json` y cómo usarlos para ejecutar tests de diferentes formas.

### Resumen de Scripts Disponibles

```json
{
  "test": "npx playwright test",
  "test:auth": "npx playwright test tests/auth/auth.spec.ts",
  "test:auth:headed": "npx playwright test tests/auth/auth.spec.ts --headed",
  "test:auth:ui": "npx playwright test tests/auth/auth.spec.ts --ui",
  "test:ui": "npx playwright test --ui",
  "test:debug": "npx playwright test --debug",
  "test:report": "npx playwright show-report"
}
```

### Descripción Detallada de Cada Script

#### 1. `npm run test` - Ejecución Completa

**Comando:** `npx playwright test`

**Qué hace:**
- Ejecuta TODOS los tests del proyecto
- Corre en modo headless (sin navegador visible)
- Ejecuta en paralelo (múltiples navegadores simultáneamente)
- Genera reporte HTML automáticamente

**Cuándo usarlo:**
- En CI/CD (Integración Continua)
- Validación final antes de mergear código
- Ejecución completa en local

**Ejemplo:**
```bash
npm run test
```

**Salida esperada:**
```
Running 2 tests using 1 worker

auth/auth.spec.ts (2 tests)
  Debe permitir el acceso con credenciales válidas
  Debe denegar el acceso con credenciales inválidas

2 passed in 5s
```

---

#### 2. `npm run test:auth` - Pruebas de un Módulo Específico

**Comando:** `npx playwright test tests/auth/auth.spec.ts`

**Qué hace:**
- Ejecuta SOLO los tests del archivo `auth.spec.ts`
- Modo headless
- Rápido para debugging de un módulo específico

**Cuándo usarlo:**
- Trabajando en el módulo de autenticación
- Después de cambios en LoginPage o LoginSteps
- Validación rápida sin ejecutar todos los tests

**Ejemplo:**
```bash
npm run test:auth
```

**Salida esperada:**
```
Running 2 tests using 1 worker

auth/auth.spec.ts (2 tests)
  Debe permitir el acceso con credenciales válidas
  Debe denegar el acceso con credenciales inválidas

2 passed in 5s
```

---

#### 3. `npm run test:auth:headed` - Modo Headed (Ver Navegador)

**Comando:** `npx playwright test tests/auth/auth.spec.ts --headed`

**Qué hace:**
- Ejecuta tests del archivo específico
- Abre navegador visible para observar cada paso
- Slowmo automático (ralentiza ejecución para ver mejor)

**Cuándo usarlo:**
- Debugging visual
- Entender qué está haciendo el test
- Verificar comportamiento en tiempo real
- Encontrar problemas de selectores

**Ejemplo:**
```bash
npm run test:auth:headed
```

**Lo que ves:**
- Navegador Chrome abierto
- Cada paso del test se ejecuta lentamente
- Puedes ver exactamente dónde hace clic, qué rellena, etc.

**Tips:**
- Puedes pausar el test presionando espacio
- Usa devtools del navegador (F12) mientras se ejecuta
- Perfecto para entender flujos complejos

---

#### 4. `npm run test:auth:ui` - Modo UI Interactivo

**Comando:** `npx playwright test tests/auth/auth.spec.ts --ui`

**Qué hace:**
- Interfaz gráfica interactiva
- Navega a través de tests con controles visuales
- Muestra timeline de ejecución
- Permite inspeccionar cada paso

**Cuándo usarlo:**
- Debugging avanzado
- Entender exactamente qué pasó en cada step
- Inspeccionar elementos HTML
- Replayar tests

**Ejemplo:**
```bash
npm run test:auth:ui
```

**Características:**
- Panel izquierdo: Lista de tests
- Panel central: Navegador mostrando página
- Panel derecho: Información de ejecución
- Timeline inferior: Cada acción del test
- Puedes hacer hover sobre acciones para ver detalles

---

#### 5. `npm run test:ui` - Modo UI para TODOS los Tests

**Comando:** `npx playwright test --ui`

**Qué hace:**
- Interfaz gráfica interactiva para TODOS los tests
- Mismo que `test:auth:ui` pero incluye toda la suite

**Cuándo usarlo:**
- Exploración general del proyecto
- Picking de tests para ejecutar
- Debugging general

**Ejemplo:**
```bash
npm run test:ui
```

**Diferencia con test:auth:ui:**
- Muestra todos los tests (.spec.ts) del proyecto
- Permite seleccionar qué tests ejecutar

---

#### 6. `npm run test:debug` - Modo Debug

**Comando:** `npx playwright test --debug`

**Qué hace:**
- Abre Playwright Inspector
- Pausa en cada línea
- Permite ejecutar paso a paso (step by step)
- Ver valores de variables

**Cuándo usarlo:**
- Debugging profundo
- Encontrar bugs complejos
- Entender flujos intrincados línea por línea
- Inspeccionar state de variables

**Ejemplo:**
```bash
npm run test:debug
```

**Lo que ves:**
- Ventana de Playwright Inspector con código
- Navegador con test ejecutándose
- Botones de control: Next, Step Into, Step Out, Resume
- Console panel para ejecutar JS

**Controls:**
- Siguiente paso (flecha derecha)
- Entrar en función (bajar)
- Salir de función (arriba)
- Continuar ejecución (play)

---

#### 7. `npm run test:report` - Ver Reporte de Tests

**Comando:** `npx playwright show-report`

**Qué hace:**
- Abre el reporte HTML generado automáticamente
- Muestra resultados de última ejecución
- Incluye screenshots y videos (si los tests fallaron)

**Cuándo usarlo:**
- Revisar qué tests pasaron/fallaron
- Ver trazas de ejecución
- Entender por qué falló un test
- Compartir resultados en el equipo

**Ejemplo:**
```bash
npm run test:report
```

**Elementos del reporte:**
- Resumen: Cuántos pasaron/fallaron
- Lista de tests: Estado de cada uno
- Duración: Cuánto tardó cada test
- Screenshots: Si hubo fallos
- Videos: Grabación del test fallido
- Trazas: Detalles técnicos de ejecución

---

### Guía Rápida: Qué Script Usar en Cada Situación

| Situación | Script | Razón |
|---|---|---|
| Desarrollo local, viendo navegador | `npm run test:auth:headed` | Ves todo lo que pasa |
| Debugging interactivo con UI | `npm run test:auth:ui` | Mejor herramientas de debugging |
| Debugging línea por línea | `npm run test:debug` | Ver estado de variables |
| Ejecución rápida (sin ver) | `npm run test:auth` | Más rápido, modo headless |
| Pre-commit (validar código) | `npm run test` | Ejecuta todo, valida integridad |
| CI/CD pipeline | `npm run test` | Automatización completa |
| Entender qué failó después | `npm run test:report` | Ver detalles del fallo |
| Agregar nuevo test | `npm run test:auth:headed` | Viendo navegador |
| Cambio en selectores | `npm run test:auth:ui` | Inspecciona elementos |

---

### Ejecutar Tests para Diferentes Módulos

El proyecto está estructurado por módulos. Para ejecutar tests de cada módulo:

**Módulo de Autenticación:**
```bash
npm run test:auth           # Headless
npm run test:auth:headed    # Con navegador visible
npm run test:auth:ui        # Interfaz interactiva
```

**Usando con otros módulos (cuando existan):**

Para crear comando similar para otro módulo, agrega a `package.json`:

```json
{
  "scripts": {
    "test:busqueda": "npx playwright test tests/busqueda/search.spec.ts",
    "test:busqueda:headed": "npx playwright test tests/busqueda/search.spec.ts --headed",
    "test:busqueda:ui": "npx playwright test tests/busqueda/search.spec.ts --ui"
  }
}
```

---

### Opciones Adicionales de Playwright CLI

Puedes combinar scripts con flags adicionales:

**Ejecutar específico test dentro de un archivo:**
```bash
npx playwright test tests/auth/auth.spec.ts -g "Debe permitir"
```

**Ejecutar con un navegador específico:**
```bash
npx playwright test --project=chrome
npx playwright test --project=firefox
npx playwright test --project=webkit
```

**Ejecutar una sola vez (sin reintento):**
```bash
npx playwright test --no-retries
```

**Ver más detalles (verbose):**
```bash
npx playwright test --verbose
```

**Actualizar snapshots:**
```bash
npx playwright test --update-snapshots
```

---

### Configuración: playwright.config.ts

El archivo `playwright.config.ts` define el comportamiento global:

```typescript
export default defineConfig({
  testDir: './tests',                    // Dónde busca tests
  fullyParallel: true,                   // Ejecuta en paralelo
  forbidOnly: !!process.env.CI,          // En CI, no permite .only
  retries: process.env.CI ? 2 : 0,       // En CI, reintentos
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',                      // Reporte HTML
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on',                         // Siempre captura trazas
    video: 'on-first-retry',             // Video solo si falla
    screenshot: 'only-on-failure',       // Screenshot solo si falla
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

**Puntos clave:**
- `testDir`: Dónde busca los archivos .spec.ts
- `reporter`: Formato de salida (html, json, junit, etc)
- `projects`: Navegadores en los que ejecutar
- `trace`, `video`, `screenshot`: Para debugging

---

### Troubleshooting de Ejecución

**Los tests no se encuentran:**
```bash
# Verifica que los archivos terminen en .spec.ts o .test.ts
ls tests/auth/auth.spec.ts
```

**Tests lentos:**
```bash
# Ejecuta con más workers
npx playwright test --workers=4
```

**Timeout de tests:**
- Aumenta timeout en playwright.config.ts o en el test específico

**Port ocupado en UI mode:**
```bash
# Especifica puerto diferente
npx playwright test --ui --port=3001
```

---

## Extensión para Nuevas Funcionalidades

### Checklist para Agregar Nueva Funcionalidad

1. Crear carpeta: `tests/nueva_funcionalidad/`

2. Dentro, crear:
   - `pages/` - Page Objects para cada página
   - `steps/` - Steps con patrón Given/When/Then
   - `fixtures/` - Datos de prueba
   - `nueva_funcionalidad.spec.ts` - Tests principales

3. En `tests/fixtures/`:
   - Crear `nueva_funcionalidad.fixture.ts` con fixtures de Playwright

4. Agregar constantes a `tests/config/appConfig.ts` si es necesario

5. Escribir tests importando el fixture correspondiente

---

### Estructura para Nueva Funcionalidad - Ejemplo (Búsqueda)

```
tests/
└── busqueda/
    ├── pages/
    │   └── SearchResultsPage.ts
    ├── steps/
    │   └── searchSteps.ts
    ├── fixtures/
    │   └── searchData.ts
    └── search.spec.ts
```

**búsqueda/pages/SearchResultsPage.ts:**
```typescript
import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';

export class SearchResultsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get searchInput() {
    return this.page.getByPlaceholder('Buscar...');
  }

  private get searchButton() {
    return this.page.getByRole('button', { name: /buscar/i });
  }

  private get resultsList() {
    return this.page.locator('[data-testid="results"]');
  }

  async navigate() {
    await this.page.goto('/buscar');
  }

  async search(termino: string) {
    await this.searchInput.fill(termino);
    await this.searchButton.click();
  }

  async expectResultsForTerm(termino: string) {
    await expect(this.resultsList).toContainText(termino);
  }

  async expectNoResults() {
    await expect(this.resultsList).toContainText('No hay resultados');
  }
}
```

**búsqueda/steps/searchSteps.ts:**
```typescript
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { logger } from '../../utils/logger';

export class SearchSteps {
  constructor(private searchPage: SearchResultsPage) {}

  async givenUserIsOnSearchPage() {
    logger.step('Usuario navega a búsqueda');
    await this.searchPage.navigate();
  }

  async whenUserSearchesFor(termino: string) {
    logger.step(`Usuario busca: ${termino}`);
    await this.searchPage.search(termino);
  }

  async thenUserShouldSeeResults(termino: string) {
    logger.step('Validando que hay resultados');
    await this.searchPage.expectResultsForTerm(termino);
    logger.success(`Resultados encontrados para: ${termino}`);
  }

  async thenUserShouldSeeNoResults() {
    logger.step('Validando que no hay resultados');
    await this.searchPage.expectNoResults();
    logger.success('Mensaje de sin resultados mostrado');
  }
}
```

**búsqueda/fixtures/searchData.ts:**
```typescript
export const searchQueries = {
  validQuery: 'playwright',
  invalidQuery: 'asdfghjklzxcvbnm',
};
```

**fixtures/search.fixture.ts:**
```typescript
import { test as base } from '@playwright/test';
import { SearchResultsPage } from '../busqueda/pages/SearchResultsPage';
import { SearchSteps } from '../busqueda/steps/searchSteps';

type SearchFixtures = {
  searchPage: SearchResultsPage;
  searchSteps: SearchSteps;
};

export const test = base.extend<SearchFixtures>({
  searchPage: async ({ page }, use) => {
    const searchPage = new SearchResultsPage(page);
    await use(searchPage);
  },

  searchSteps: async ({ page }, use) => {
    const searchPage = new SearchResultsPage(page);
    const steps = new SearchSteps(searchPage);
    await use(steps);
  },
});

export { expect } from '@playwright/test';
```

**búsqueda/search.spec.ts:**
```typescript
import { test } from '../fixtures/search.fixture';
import { searchQueries } from './fixtures/searchData';

test('Debe mostrar resultados para búsqueda válida', async ({ searchSteps }) => {
  await searchSteps.givenUserIsOnSearchPage();
  await searchSteps.whenUserSearchesFor(searchQueries.validQuery);
  await searchSteps.thenUserShouldSeeResults(searchQueries.validQuery);
});

test('Debe mostrar sin resultados para búsqueda inválida', async ({ searchSteps }) => {
  await searchSteps.givenUserIsOnSearchPage();
  await searchSteps.whenUserSearchesFor(searchQueries.invalidQuery);
  await searchSteps.thenUserShouldSeeNoResults();
});
```

---

## Ejemplos Prácticos

### Ejemplo 1: Agregar un método a LoginPage

**Escenario:** Necesitas validar que el campo de username tenga el atributo required.

**Pasos:**

1. Agregar a `LoginPage.ts`:
```typescript
async expectUsernameFieldIsRequired() {
  const isRequired = await this.usernameInput.evaluate((el) => 
    (el as HTMLInputElement).required
  );
  expect(isRequired).toBe(true);
}
```

2. Agregar a `loginSteps.ts`:
```typescript
async thenUsernameFieldShouldBeRequired() {
  logger.step('Validando que username es requerido');
  await this.loginPage.expectUsernameFieldIsRequired();
  logger.success('Campo username es requerido');
}
```

3. Usar en test:
```typescript
test('Username debe ser requerido', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.thenUsernameFieldShouldBeRequired();
});
```

---

### Ejemplo 2: Agregar datos de prueba

**Escenario:** Quieres probar con múltiples conjuntos de credenciales inválidas.

**En `loginData.ts`:**
```typescript
export const invalidCredentials = [
  { username: 'user1', password: 'wrong1' },
  { username: 'user2', password: 'wrong2' },
  { username: '', password: 'somepassword' },
];
```

**En test:**
```typescript
import { invalidCredentials } from './fixtures/loginData';

for (const creds of invalidCredentials) {
  test(`Login debe fallar con ${creds.username}`, async ({ loginSteps }) => {
    await loginSteps.givenUserIsOnLoginPage();
    await loginSteps.whenUserLogsInWith(creds.username, creds.password);
    await loginSteps.thenUserShouldSeeErrorMessage('Invalid credentials');
  });
}
```

---

### Ejemplo 3: Combinando multiple Page Objects

**Escenario:** El login te lleva a una página de dashboard, y necesitas validar el dashboard.

**1. Crear DashboardPage:**
```typescript
export class DashboardPage extends BasePage {
  private get userGreeting() {
    return this.page.locator('[data-testid="greeting"]');
  }

  async expectGreetingMessage(username: string) {
    await expect(this.userGreeting).toContainText(username);
  }
}
```

**2. Crear DashboardSteps:**
```typescript
export class DashboardSteps {
  constructor(private dashboardPage: DashboardPage) {}

  async thenUserShouldSeeGreeting(username: string) {
    await this.dashboardPage.expectGreetingMessage(username);
  }
}
```

**3. Crear fixture combinado:**
```typescript
export const test = base.extend<AuthFixtures & DashboardFixtures>({
  loginPage: async ({ page }, use) => { ... },
  loginSteps: async ({ page }, use) => { ... },
  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },
  dashboardSteps: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    const steps = new DashboardSteps(dashboardPage);
    await use(steps);
  },
});
```

**4. Usar en test:**
```typescript
test('After login, user should see dashboard', async ({ loginSteps, dashboardSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
  await loginSteps.thenUserShouldBeOnSecurePage();
  await dashboardSteps.thenUserShouldSeeGreeting(validCredentials.username);
});
```

---

## Mejores Prácticas

1. **Nunca hardcodees datos** - Usa appConfig y fixtures
2. **Mantén locators privados** - Solo expone métodos públicos
3. **Un assertion por expectativa** - Separa validaciones en métodos diferentes
4. **Usa logs descriptivos** - Facilita debugging
5. **Hereda de BasePage** - Reutiliza funcionalidad común
6. **Crea fixtures para cada módulo** - Mantén organizado
7. **Documentación en comentarios** - Explica por qué, no qué
8. **DRY (Don't Repeat Yourself)** - Si repites código, refactoriza

---

## Troubleshooting Común

**Problema:** Test falla pero no sé por qué
**Solución:** 
- Ejecuta con `npm run test:debug`
- Usa `logger.step()` para seguir ejecución
- Captura screenshots con `await page.screenshot()`

**Problema:** Locator no encuentra el elemento
**Solución:**
- Verifica que el selector sea correcto
- Usa `page.pause()` para pausar ejecución
- Inspecciona el elemento en el navegador

**Problema:** Test es demasiado lento
**Solución:**
- Paraleliza tests en playwright.config.ts
- Evita navegaciones innecesarias

## Conceptos para poder dominar esta estructura

### El Flujo de Responsabilidades (Capas)

La arquitectura funciona como capas que se comunican de forma unidireccional:

```
Tests (Spec) 
    |
    v
Steps (Gherkin: Given/When/Then)
    |
    v
Page Objects (Acciones y Validaciones)
    |
    v
BasePage (Funcionalidad común)
    |
    v
Playwright API (page, expect, locators)
```

Cada capa tiene un único propósito y no debe violar sus límites.

### Principios Clave

**1. Test es la Orquestación**
Los specs (*.spec.ts) son el director de orquesta. No contienen detalles técnicos ni selectores. Solo orquesta steps en orden.

```typescript
// Correcto - Alto nivel, legible
test('Login exitoso', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith(user, pass);
  await loginSteps.thenUserShouldBeOnSecurePage();
});

// Incorrecto - Detalles técnicos en test
test('Login exitoso', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input#username').fill(user);
  await page.locator('button').click();
});
```

**2. Steps es la Traducción del Negocio**
Steps traducen requisitos de negocio a lenguaje técnico. Siguen patrón Given/When/Then. No contienen selectores.

```typescript
// Correcto - Lenguaje de negocio
async whenUserLogsInWith(user: string, pass: string) {
  logger.step(`Usuario intenta login con: ${user}`);
  await this.loginPage.login(user, pass);
}

// Incorrecto - Mezcla negocio con técnica
async whenUserLogsInWith(user: string, pass: string) {
  await this.page.locator('#username').fill(user);
  await this.page.locator('#password').fill(pass);
  await this.page.click('button');
}
```

**3. Page Objects es la Interfaz con la UI**
Page Objects encapsulan selectores y acciones. Exponen solo métodos públicos que representan acciones del usuario o validaciones.

```typescript
// Correcto - Interfaz limpia
export class LoginPage extends BasePage {
  private get usernameInput() {  // Privado
    return this.page.getByLabel('Username');
  }

  async login(user: string, pass: string) {  // Público
    await this.usernameInput.fill(user);
    // ...
  }
}

// Incorrecto - Expone detalles internos
export class LoginPage {
  get usernameLocator() {  // Público pero no debería
    return this.page.locator('#username');
  }
}
```

**4. BasePage es Reutilización**
BasePage contiene acciones comunes que todas las páginas necesitan (screenshots, waits, navigation helpers).

```typescript
// Todos los Page Objects heredan esto
export class BasePage {
  async takeScreenshot(name: string) { }
  async waitForElement(selector: string) { }
  async getCurrentUrl(): Promise<string> { }
}

export class LoginPage extends BasePage {
  // Automáticamente tiene acceso a takeScreenshot, waitForElement, etc
}
```

**5. Config es la Verdad Única**
Ningún dato, URL o credencial debe estar hardcodeado. TODO centralizado en appConfig.

```typescript
// Correcto - Centralizado
import { appConfig } from '../../config/appConfig';
await page.goto(appConfig.pages.login);

// Incorrecto - Hardcodeado
await page.goto('/login');
```

**6. Fixtures es la Inyección de Dependencias**
Fixtures de Playwright inyectan dependencias automáticamente. No instancies objetos manualmente en tests.

```typescript
// Correcto - Via fixture
test('test', async ({ loginSteps }) => {
  // loginSteps ya está inicializado
  await loginSteps.givenUserIsOnLoginPage();
});

// Incorrecto - Instancia manual
test('test', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);
  // Más código, más acoplamiento
});
```

### Analogía: Construcción de un Edificio

Imagina que estás construyendo un edificio:

- **Planos (Config):** Define qué se construirá. No cambia durante la construcción.
- **Cimientos (BasePage):** Base sólida sobre la que construyes todo.
- **Paredes/Pisos (Page Objects):** Estructura específica de cada "piso" (página).
- **Instrucciones de Construcción (Steps):** Cómo construir usando las paredes y pisos (Given/When/Then).
- **Proyecto Final (Tests):** El resultado final, lo que el cliente ve.

Si cambias un plano (config), afecta toda la construcción correctamente. Si cambias una pared (Page Object), solo ese piso se ve afectado. El proyecto final no cambia.

### Flujo de Implementación para Dominar Esto

**Paso 1: Entiende los límites**
Cada componente vive en su espacio y habla con los vecinos de forma ordenada.

```
Tests solo hablan con Steps
Steps solo hablan con Page Objects
Page Objects solo hablan con BasePage y Playwright
BasePage solo habla con Playwright
```

**Paso 2: Evita violaciones de capas**
No hagas esto:

```typescript
// Mal: Steps accediendo a page directamente
async whenUserLogsIn() {
  await this.page.locator('#username').fill('user');  // Incorrecto
}

// Bien: Steps usa Page Objects
async whenUserLogsIn(user: string, pass: string) {
  await this.loginPage.login(user, pass);  // Correcto
}
```

**Paso 3: Pregúntate dónde va el código**
Cuando escribas nuevo código, pregúntate:

- ¿Es una conducta de usuario? → Nuevo Test
- ¿Es un paso de negocio? → Nuevo Step
- ¿Es una acción en la UI? → Nuevo Page Object
- ¿Es común a varias páginas? → BasePage
- ¿Es una constante o configuración? → appConfig
- ¿Es un dato de prueba? → fixtures

**Paso 4: DRY (Don't Repeat Yourself)**
Si escribes algo similar dos veces, refactoriza.

```typescript
// Versión 1: Repetido
async givenAdminIsLoggedIn() {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(adminUser, adminPass);
}

async givenRegularUserIsLoggedIn() {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(regularUser, regularPass);
}

// Versión 2: DRY - Usar parámetros/datos
async givenUserIsLoggedIn(user: string, pass: string) {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(user, pass);
}
```

### Resumen: Las Reglas de Oro

1. **Cada componente tiene un propósito único y claro**
2. **No crucemos capas - cada una tiene responsabilidades definidas**
3. **Selectores siempre en Page Objects, nunca en tests o steps**
4. **Datos siempre centralizados (config y fixtures data)**
5. **Tests = orquestación simple, Steps = traducción negocio, Pages = interfaz UI**
6. **Cuando dudes, sigue el flujo: Test → Steps → Pages → BasePage → Playwright**

Domina estos conceptos y la arquitectura será como segunda naturaleza.

---

## Anti-Patterns: Lo que NO debes hacer

Los anti-patterns son patrones de código que parecen buena opción pero crean problemas a largo plazo. Aquí están los más comunes en arquitectura de testing:

### Anti-Pattern 1: Selectores Hardcodeados en Tests

**Lo que NO hacer:**
```typescript
test('Login', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input#username').fill('user');  // INCORRECTO: Selector en test
  await page.locator('input#password').fill('pass');
  await page.locator('button.login-btn').click();
  await expect(page.locator('#success-msg')).toBeVisible();
});
```

**Por qué es malo:**
- Si cambia el selector, tienes que actualizar TODO el repositorio
- Los tests son difíciles de leer
- No hay reutilización

**Cómo hacerlo bien:**
```typescript
test('Login', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith('user', 'pass');
  await loginSteps.thenUserShouldSeeSuccessMessage();
});
```

---

### Anti-Pattern 2: Datos Hardcodeados en Tests

**Lo que NO hacer:**
```typescript
test('Login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('juan@example.com');  // INCORRECTO: Email hardcodeado
  await page.getByLabel('Password').fill('password123');       // INCORRECTO: Pass hardcodeada
});
```

**Por qué es malo:**
- Si los datos de prueba cambian, necesitas actualizar múltiples tests
- No hay forma centralizada de manejar datos
- Inseguro (credenciales en el código)

**Cómo hacerlo bien:**
```typescript
// fixtures/loginData.ts
export const validCredentials = {
  username: process.env.USER_NAME!,
  password: process.env.PASSWORD!,
};

// test
test('Login', async ({ loginSteps }) => {
  await loginSteps.whenUserLogsInWith(validCredentials.username, validCredentials.password);
});
```

---

### Anti-Pattern 3: Tests Acoplados (Dependencias entre Tests)

**Lo que NO hacer:**
```typescript
let userId: string;

test('Crear usuario', async ({ page }) => {
  // Test 1 crea usuario
  userId = response.id;  // Guardar para test siguiente
});

test('Modificar usuario', async ({ page }) => {
  // Test 2 depende de Test 1
  await page.goto(`/user/${userId}`);  // Usa userId del test anterior
});
```

**Por qué es malo:**
- Si el primer test falla, el segundo también falla (aunque su código sea correcto)
- Tests deben ser independientes y ejecutables en cualquier orden
- Debugging es difícil

**Cómo hacerlo bien:**
```typescript
test('Crear y modificar usuario', async ({ loginSteps, userSteps }) => {
  // Un solo test que hace ambas cosas
  await userSteps.givenUserIsCreated('Juan');
  await userSteps.whenUserIsModified('Juan', 'Carlos');
  await userSteps.thenUserNameShouldBe('Carlos');
});

test('Crear usuario', async ({ userSteps }) => {
  // Tests independientes
  await userSteps.givenUserIsCreated('Juan');
  await userSteps.thenUserShouldExist('Juan');
});

test('Modificar usuario', async ({ userSteps }) => {
  // No depende de otro test
  await userSteps.givenUserExists('Juan');
  await userSteps.whenUserIsModified('Juan', 'Carlos');
  await userSteps.thenUserNameShouldBe('Carlos');
});
```

---

### Anti-Pattern 4: Lógica Compleja en Page Objects

**Lo que NO hacer:**
```typescript
export class LoginPage extends BasePage {
  async login(user: string, pass: string) {
    await this.usernameInput.fill(user);
    await this.passwordInput.fill(pass);
    await this.loginButton.click();
    
    // INCORRECTO: Lógica condicional compleja
    if (pass.length < 6) {
      await expect(this.errorBanner).toContainText('Password too short');
    } else {
      await expect(this.successBanner).toBeVisible();
    }
  }
}
```

**Por qué es malo:**
- Page Objects deben ser simples (locators + acciones)
- Las validaciones deben estar en Steps
- Mezcla responsabilidades

**Cómo hacerlo bien:**
```typescript
// Page Object: Solo acciones
export class LoginPage extends BasePage {
  async login(user: string, pass: string) {
    await this.usernameInput.fill(user);
    await this.passwordInput.fill(pass);
    await this.loginButton.click();
  }

  async expectErrorMessage(msg: string) {
    await expect(this.errorBanner).toContainText(msg);
  }

  async expectSuccessMessage(msg: string) {
    await expect(this.successBanner).toBeVisible();
  }
}

// Steps: Orquestación y validaciones
export class LoginSteps {
  async thenUserShouldSeeErrorForShortPassword() {
    await this.loginPage.expectErrorMessage('Password too short');
  }

  async thenUserShouldLoginSuccessfully() {
    await this.loginPage.expectSuccessMessage();
  }
}
```

---

### Anti-Pattern 5: Tests Demasiado Específicos

**Lo que NO hacer:**
```typescript
test('Login button should have red background on hover', async ({ page }) => {
  // INCORRECTO: Test muy específico de implementación
  await page.locator('button').hover();
  const bgColor = await page.locator('button').evaluate(
    el => window.getComputedStyle(el).backgroundColor
  );
  expect(bgColor).toBe('rgb(255, 0, 0)');
});
```

**Por qué es malo:**
- Tests implementación técnica, no comportamiento
- Frágiles: un cambio de CSS rompe el test
- No prueba lo importante (que el botón funciona)

**Cómo hacerlo bien:**
```typescript
test('Login button should be clickable', async ({ loginSteps }) => {
  // CORRECTO: Test el comportamiento, no la implementación
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserClicksLoginButton();
  // Verificar que algo sucedió (navegación, mensaje, etc)
  await loginSteps.thenUserShouldSeeResult();
});
```

---

### Anti-Pattern 6: No Usar Fixtures

**Lo que NO hacer:**
```typescript
test('Login', async ({ page }) => {
  // INCORRECTO: Instanciar manualmente
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);
  
  await loginSteps.givenUserIsOnLoginPage();
  // ... más código ...
});

test('Logout', async ({ page }) => {
  // INCORRECTO: Repetir instanciación
  const loginPage = new LoginPage(page);
  const loginSteps = new LoginSteps(loginPage);
  // ... código ...
});
```

**Por qué es malo:**
- Repetición de código
- Difícil de mantener (cambio en los constructores afecta todos los tests)
- No aprovechas ventajas de Playwright

**Cómo hacerlo bien:**
```typescript
// Fixture define las instancias
export const test = base.extend({
  loginSteps: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    const steps = new LoginSteps(loginPage);
    await use(steps);
  },
});

// Tests son limpios
test('Login', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
});

test('Logout', async ({ loginSteps }) => {
  await loginSteps.whenUserLogsOut();
});
```

---

### Anti-Pattern 7: Assertions Múltiples sin Claridad

**Lo que NO hacer:**
```typescript
test('Login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('user');
  await page.getByLabel('Password').fill('pass');
  await page.click('button');
  
  // INCORRECTO: Múltiples assertions sin separación clara
  await expect(page).toHaveURL(/secure/);
  const banner = page.locator('#flash');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('success');
  await expect(page.locator('.user-name')).toContainText('user');
});
```

**Por qué es malo:**
- Si una falla, no sabes cuál fue exactamente
- Difícil de leer el flujo
- Difícil de debuggear

**Cómo hacerlo bien:**
```typescript
test('Login', async ({ loginSteps }) => {
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith('user', 'pass');
  
  // CORRECTO: Cada validación es clara
  await loginSteps.thenUserShouldBeOnSecurePage();
  await loginSteps.thenUserShouldSeeSuccessMessage();
  await loginSteps.thenUserProfileShouldShowName('user');
});
```

---

### Anti-Pattern 8: Esperas Innecesarias

**Lo que NO hacer:**
```typescript
test('Login', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'networkidle' });  // Innecesario
  await page.getByLabel('Username').fill('user');
  await page.waitForTimeout(1000);  // INCORRECTO: Espera fija
  await page.getByLabel('Password').fill('pass');
  await page.click('button');
  await page.waitForTimeout(2000);  // INCORRECTO: Espera fija
});
```

**Por qué es malo:**
- Hace tests más lentos
- `waitForTimeout` es frágil (puede ser insuficiente o excesivo)
- Playwright ya espera automáticamente

**Cómo hacerlo bien:**
```typescript
test('Login', async ({ loginSteps }) => {
  // Playwright espera automáticamente a que los elementos sean interactivos
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith('user', 'pass');
  
  // Esperar a elemento específico solo si es necesario
  await page.waitForSelector('[data-testid="welcome-message"]');
});
```

---

### Anti-Pattern 9: No Usar TypeScript Correctamente

**Lo que NO hacer:**
```typescript
// INCORRECTO: Tipos genéricos, no específicos
async login(data: any): Promise<any> {
  // Nadie sabe qué espera o qué retorna
  return await this.loginPage.login(data);
}

// INCORRECTO: Parámetros opcionales cuando deberían ser requeridos
async login(user?: string, pass?: string) {
  // ¿Qué pasa si no se proporcionan?
}
```

**Por qué es malo:**
- Pierdes las ventajas de TypeScript (type checking)
- Errores en tiempo de ejecución en lugar de tiempo de compilación
- Código menos mantenible

**Cómo hacerlo bien:**
```typescript
// CORRECTO: Tipos específicos
async login(user: string, pass: string): Promise<void> {
  await this.usernameInput.fill(user);
  await this.passwordInput.fill(pass);
  await this.loginButton.click();
}

// CORRECTO: Tipos claros en interfaces
interface Credentials {
  username: string;
  password: string;
}

async loginWithCredentials(creds: Credentials): Promise<void> {
  await this.login(creds.username, creds.password);
}
```

---

### Anti-Pattern 10: Logging Insuficiente

**Lo que NO hacer:**
```typescript
test('Login', async ({ loginSteps }) => {
  // INCORRECTO: Sin logging, sin idea de qué pasó
  await loginSteps.givenUserIsOnLoginPage();
  await loginSteps.whenUserLogsInWith('user', 'pass');
  await loginSteps.thenUserShouldBeOnSecurePage();
  // Si falla, no sabes en cuál step
});
```

**Por qué es malo:**
- Debugging es muy difícil
- No sabes dónde exactamente falló
- Perderás mucho tiempo investigando

**Cómo hacerlo bien:**
```typescript
// Agregar logging a los Steps
export class LoginSteps {
  async givenUserIsOnLoginPage() {
    logger.step('Usuario navega a página de login');
    await this.loginPage.navigate();
    logger.success('Usuario está en página de login');
  }

  async whenUserLogsInWith(user: string, pass: string) {
    logger.step(`Usuario intenta login con: ${user}`);
    await this.loginPage.login(user, pass);
    logger.success('Credentials enviadas');
  }

  async thenUserShouldBeOnSecurePage() {
    logger.step('Validando que usuario está en página segura');
    await this.loginPage.expectSecurePageUrl();
    logger.success('Usuario está en página segura');
  }
}
```

---

## Resumen: Evita estos 10 Anti-Patterns

| Anti-Pattern | Consecuencia | Solución |
|---|---|---|
| Selectores en tests | Cambios frágiles | Usar Page Objects |
| Datos hardcodeados | No reutilizable | Usar fixtures/config |
| Tests acoplados | Fallos en cascada | Tests independientes |
| Lógica compleja en Pages | Responsabilidades mixtas | Separar en Steps |
| Tests muy específicos | Frágiles a cambios UI | Testear comportamiento |
| No usar Fixtures | Código repetido | Inyección de dependencias |
| Assertions confusas | Debugging difícil | Separar en métodos claros |
| Esperas innecesarias | Tests lentos | Playwright espera automático |
| Tipos genéricos | Errores runtime | Usar TypeScript fuerte |
| Sin logging | Debugging imposible | Agregar logger en Steps |

Evita estos patrones y tu suite de tests será mantenible y escalable.

---

# Glosario de Terminología

## A

### Action Method
Un método en un Page Object que realiza una acción específica en la UI (no validación).

Ejemplo:
```typescript
async login(username: string, password: string) {  // Action Method
  await this.usernameInput.fill(username);
  await this.passwordInput.fill(password);
  await this.loginButton.click();
}
```

### Assertion
Validación que verifica que algo es verdadero. En Playwright usamos `expect()`.

Ejemplo:
```typescript
await expect(page).toHaveURL(/secure/);  // Es el assertion
```

### Async/Await
Palabras clave de JavaScript para manejar operaciones asincrónicas. Playwright es completamente asincrónico.

```typescript
async function hacerAlgo() {  // async
  await page.goto('/login');  // await espera a que termine
}
```

## B

### BasePage
Clase base que hereda todos los Page Objects. Contiene métodos y propiedades comunes a todas las páginas.

Ejemplo:
```typescript
export class LoginPage extends BasePage {  // Hereda de BasePage
  // Acceso automático a waitForElement(), takeScreenshot(), etc
}
```

### BDD (Behavior Driven Development)
Metodología que escribe tests en lenguaje cercano al negocio usando Given/When/Then.

Ejemplo:
```
Given: Usuario está en página de login
When: Usuario ingresa credenciales
Then: Usuario debe ver mensaje de éxito
```

### Behavior
El comportamiento o conducta que debe tener la aplicación. Los tests verifican comportamientos.

## C

### Callback
Función que se pasa como argumento a otra función para ejecutarse después.

Ejemplo:
```typescript
test('nombre', loginSuccessAction);  // loginSuccessAction es un callback
```

### Configuration (Config)
Archivo centralizado con todas las variables de entorno y constantes de la aplicación.

Archivo: `tests/config/appConfig.ts`

### Coupling (Acoplamiento)
Cuando dos componentes dependen fuertemente entre sí. Menos acoplamiento = mejor diseño.

Malo: Steps accede a `page` directamente
Bueno: Steps usa Page Objects

## D

### Dependency Injection (DI)
Patrón que proporciona dependencias de forma automática. Playwright lo hace con fixtures.

```typescript
test('test', async ({ loginPage }) => {
  // loginPage se inyecta automáticamente
});
```

### DOM (Document Object Model)
La estructura de elementos HTML de una página web.

### Dry (Don't Repeat Yourself)
Principio de no repetir código. Si escribes algo igual dos veces, refactoriza.

## E

### Element
Componente HTML de la página (button, input, div, etc).

### Encapsulation (Encapsulación)
Ocultar detalles internos exponiendo solo lo necesario.

```typescript
private get username() { }  // Privado - ocultado
async login() { }  // Público - expuesto
```

### Expect
Función de Playwright para hacer assertions (validaciones).

```typescript
await expect(page).toHaveURL('/secure');
```

## F

### Fixture
Objeto preconfigurable que Playwright inyecta automáticamente en tests.

```typescript
test('test', async ({ loginSteps }) => {  // loginSteps es un fixture
```

### Flow (Flujo)
Secuencia de pasos que sigue un usuario o test.

Ejemplo: Login Flow = navega → rellena form → hace clic → valida

### Frontend
La parte visual de la aplicación que ve el usuario.

## G

### Gherkin
Lenguaje simple para escribir tests en formato Given/When/Then. Usado en BDD.

```
Given usuario está en login
When usuario ingresa credenciales
Then usuario ve mensaje de éxito
```

### Getty-When-Then
Ver "Given-When-Then"

### Given-When-Then
Estructura estándar de BDD:
- Given: Precondición (estado inicial)
- When: Acción (qué hace el usuario)
- Then: Validación (qué esperas que pase)

## H

### Headless Mode
Ejecución del navegador sin interfaz visual (más rápido).

```bash
npm run test  # Headless por defecto
```

### Headed Mode
Ejecución con navegador visual. Útil para debugging.

```bash
npm run test:headed
```

### Helper Method
Método que ayuda a hacer una tarea común. Ejemplo: waitForElement() en BasePage.

## I

### Integration Test
Test que verifica que múltiples componentes funcionan juntos.

Ejemplo: Login test que verifica (UI + validación + redirección)

## L

### Locator
Forma de encontrar elementos en la página. Playwright tiene varios tipos.

```typescript
page.getByLabel('Username')  // Locator
page.getByRole('button', { name: /login/i })  // Locator
```

### Logger
Herramienta para registrar eventos durante la ejecución del test.

```typescript
logger.step('Usuario intenta login');
logger.success('Login exitoso');
```

## M

### Maintenance
Actividad de mantener código limpio y actualizado.

### Method
Función dentro de una clase.

```typescript
async login(user: string, pass: string) {  // Este es un method
  // código
}
```

### Mock
Simulación de datos u objetos para testing.

## N

### Negative Testing
Testear casos que NO deberían funcionar (errores).

Ejemplo: Login con credenciales inválidas debe fallar

### Null Safety
Garantizar que un valor no es null/undefined antes de usarlo.

```typescript
await page.getByLabel('Username').fill(process.env.USER_NAME!);  // El ! dice que no es null
```

## O

### Object
En TypeScript/JavaScript, estructura con propiedades y métodos.

```typescript
export class LoginPage {  // Este es un Object (class)
  async login() { }
}
```

## P

### Page Object / Page Object Model (POM)
Clase que encapsula todos los selectores y acciones de una página.

Archivo: `tests/auth/pages/LoginPage.ts`

### Pattern
Solución reutilizable a un problema común.

Ejemplos: POM, BDD, Fixtures

### Positive Testing
Testear casos que DEBERÍAN funcionar (happy path).

Ejemplo: Login con credenciales válidas debe funcionar

### Precondition
Requisito previo que debe existir antes de ejecutar un test.

Ejemplo: Usuario debe estar en página de login antes de intenatar login

## R

### Refactoring
Cambiar código sin cambiar su funcionamiento. Objetivo: mejorar claridad y mantenibilidad.

### Regression
Cuando algo que funcionaba antes, deja de funcionar.

Regression Test: Test que verifica que algo sigue funcionando

### Responsibility (Responsabilidad)
Lo que cada componente está encargado de hacer.

LoginPage es responsable de interactuar con login UI
Steps es responsable de orquestar acciones

### Reusability
Capacidad de usar código en múltiples lugares sin duplicar.

## S

### Scope
Alcance de una variable o función. Importante en TypeScript/JavaScript.

```typescript
private get usernameInput() { }  // Scope: Privado (solo en esta clase)
async login() { }  // Scope: Público (accesible desde afuera)
```

### Selector
Cadena de texto que identifica un elemento HTML.

```typescript
'input#username'  // CSS selector
'[data-testid="username"]'  // Attribute selector
```

### Setup
Preparación inicial antes de ejecutar un test.

Ejemplo en fixture: Crear instancia de LoginPage

### Snapshot
Captura del estado de la aplicación en un momento.

Útil para debugging: tomar screenshot cuando falla

### SPA (Single Page Application)
Aplicación web que no recarga la página completa (React, Vue, Angular).

### State
Condición o situación actual de la aplicación.

Ejemplo: Usuario está logged in = estado autenticado

### Step
Acción específica dentro de un test. Sigue patrón Given/When/Then.

```typescript
await loginSteps.givenUserIsOnLoginPage();  // Un step
await loginSteps.whenUserLogsInWith(...);  // Otro step
```

## T

### Teardown
Limpieza después de ejecutar un test.

Ejemplo en fixture: Limpiar datos o cerrar sesiones

### Test Data
Datos específicos usados en tests (credenciales, números, textos).

Archivo: `tests/auth/fixtures/loginData.ts`

### Test-Driven Development (TDD)
Escribir tests ANTES de escribir el código de producción.

Flujo: Test → Código → Refactor

### Timeout
Tiempo máximo que Playwright espera antes de fallar.

```typescript
await page.goto('/login', { timeout: 5000 });  // 5 segundos
```

### Type/TypeScript
Sistema de tipos que ayuda a escribir código más seguro.

```typescript
async login(username: string, password: string): Promise<void> {  // Tipos especificados
  // código
}
```

## U

### Unit Test
Test que verifica una sola función o método en aislamiento.

## V

### Validation
Verificación de que algo es correcto. Usa `expect()` en Playwright.

```typescript
await expect(banner).toContainText('Success');  // Una validación
```

### Variable
Contenedor de un valor que puede cambiar.

```typescript
const username = 'juan';  // Variable
```

### Visibility
Si un elemento es visible (display: visible) o no.

```typescript
await expect(element).toBeVisible();
```

## W

### Wait/WaitFor
Esperar a que algo suceda antes de continuar.

```typescript
await page.waitForSelector('#element');  // Espera a que aparezca
```

### Workflow
Secuencia de pasos de principio a fin.

Ejemplo: Workflow de login = navegar → rellenar → enviar → validar

## Z

### Zero Touch
Principio de no modificar nada manualmente durante tests. Todo automático.

---

## Combinaciones de Términos Importantes

### POM + BDD
Combinación de Page Object Model con Behavior Driven Development.
- Pages = encapsulación de UI
- Steps = traducción de negocio
- Tests = orquestación clara

### Fixtures + DI
Fixtures de Playwright inyectan dependencias automáticamente.
```typescript
test('test', async ({ loginPage, loginSteps }) => {
  // Ambas inyectadas automáticamente
});
```

### Async/Await + Promise
Toda operación en Playwright es asincrónica (retorna Promise).
```typescript
const url = await page.url();  // Espera a obtener URL
```

### Happy Path + Negative Tests
- Happy Path: Caso donde todo funciona (usuario ingresa datos válidos)
- Negative: Caso donde algo falla (usuario ingresa datos inválidos)

### Setup + Test + Teardown
Estructura completa de un test:
1. Setup: Preparar datos
2. Test: Ejecutar pasos
3. Teardown: Limpiar recursos
