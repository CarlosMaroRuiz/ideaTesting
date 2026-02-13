# Conceptos Basicos

## El objeto page
En pocas palabras page representa una sola pestana dentro del navegador que son usando
por diferentes browser


# Objeto `page` en Playwright 

En Playwright, `page` representa una pestaña/ventana del navegador. **Siempre** lo usamos tipado desde `@playwright/test`:

```ts
import { test, expect, Page } from '@playwright/test';

test('ejemplo con page', async ({ page }: { page: Page }) => {
  await page.goto('https://example.com');
});
```

***

## 1. Navegación

### `page.goto(url, options?)`

Navega a una URL y espera a que la página cargue según la `waitUntil` indicada.

```ts
await page.goto('https://example.com', {
  waitUntil: 'networkidle',
  timeout: 30_000,
  referer: 'https://google.com',
});
```

**`options` principales:**

- `waitUntil`: `'load' | 'domcontentloaded' | 'networkidle' | 'commit'`  
  - `networkidle`: espera a que no haya requests en vuelo (útil en SPAs).  
- `timeout`: número en ms (por defecto 30_000).  
- `referer`: string opcional, cabecera referer para esa navegación.  

***

### Otras de navegación

```ts
await page.reload({ waitUntil: 'domcontentloaded' });
await page.goBack();
await page.goForward();
const currentUrl = page.url();
const title = await page.title();
```

***

## 2. Interacción con elementos

En TS, solemos usar `locators` (`page.getByRole`, `page.getByText`, etc.), pero `page` también expone métodos directos por `selector`.

### `page.click(selector, options?)`

```ts
await page.click('button#login', {
  button: 'left',        // 'left' | 'right' | 'middle'
  clickCount: 1,
  delay: 50,             // ms entre mousedown y mouseup
  timeout: 5_000,
  force: false,          // true = ignora visibilidad/habilitado
});
```

### `page.fill(selector, value, options?)`

```ts
await page.fill('input[name="email"]', 'user@test.com', {
  timeout: 5_000,
  noWaitAfter: false, // true = no espera navegación posterior
});
```

### `page.type(selector, text, options?)`

Simula tipeo carácter por carácter.

```ts
await page.type('#search', 'playwright', { delay: 100 });
```

### Checks y selects

```ts
await page.check('#terms');
await page.uncheck('#terms');

await page.selectOption('#country', 'MX');              // value
await page.selectOption('#country', { label: 'México' });
await page.selectOption('#country', { index: 3 });
```

***

## 3. Locators y consultas

Aunque lo moderno es usar `page.getByX`, `page` mantiene métodos de selección base:

```ts
const elementHandle = await page.$('.btn-primary');
const elements = await page.$$('.product');

const text = await page.textContent('h1');
const attr = await page.getAttribute('#user', 'data-id');
```

Con evaluación en el DOM:

```ts
const items = await page.$$eval('.product', (nodes) =>
  nodes.map((n) => n.textContent?.trim()),
);
```

En TS, la función que pasas a `$$eval` corre en el navegador, así que no tiene acceso a variables de Node, solo a lo que le pases como arg.

***

## 4. Evaluar código en la página

### `page.evaluate(pageFunction, arg?)`

```ts
const result = await page.evaluate((selector) => {
  const el = document.querySelector(selector);
  return el?.textContent || '';
}, 'h1');

console.log(result);
```

Aquí `pageFunction` está tipado como función que corre en el contexto del navegador. El tipo de retorno debe ser serializable (string, number, boolean, objetos/arrays simples).

***

## 5. Esperas y sincronización

Playwright ya hace **auto‑wait**, pero `page` tiene métodos explícitos:

```ts
await page.waitForSelector('#dashboard', {
  state: 'visible',      // 'attached' | 'detached' | 'visible' | 'hidden'
  timeout: 10_000,
});

await page.waitForURL(/dashboard/, { timeout: 10_000 });

await page.waitForLoadState('networkidle');
```

Evita usar `waitForTimeout` salvo casos muy especiales:

```ts
await page.waitForTimeout(1_000); // anti‑patrón en la mayoría de casos
```

***

## 6. Screenshots y debugging visual

### `page.screenshot(options?)`

```ts
await page.screenshot({
  path: 'screenshots/home.png',
  fullPage: true,
});
```

Con TS, `path` es opcional si dominas rutas desde config.

***

## 7. Frames, contextos y ventanas

```ts
const context = page.context();
const mainFrame = page.mainFrame();
const frames = page.frames();

const popupPromise = page.waitForEvent('popup');
await page.click('a[target="_blank"]');
const popup = await popupPromise;
await popup.waitForLoadState();
```

***

## 8. Eventos (console, network, errores)

En TS, puedes tipar los callbacks para mayor claridad:

```ts
page.on('console', (msg) => {
  console.log(`[console][${msg.type()}] ${msg.text()}`);
});

page.on('pageerror', (err) => {
  console.error('Error en la página:', err.message);
});

page.on('request', (req) => {
  console.log('Request:', req.method(), req.url());
});
```

***

## 9. Ejemplo completo en TypeScript

```ts
import { test, expect } from '@playwright/test';

test('demo de page api', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/login', {
    waitUntil: 'domcontentloaded',
    timeout: 20_000,
  });

  await page.fill('#username', 'tomsmith');
  await page.fill('#password', 'SuperSecretPassword!');
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL(/secure/);
  await expect(page.getByText('You logged into a secure area!')).toBeVisible();

  await page.screenshot({ path: 'screenshots/secure-area.png', fullPage: true });
});
```

***

Si quieres, en el siguiente paso puedo extender este `.md` con una tabla tipo “Categoría → Método → Ejemplo corto TS” para que lo pegues directo en tu manual.