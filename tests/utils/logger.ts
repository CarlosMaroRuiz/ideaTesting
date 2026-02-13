/**
 * Logger customizado
 * Proporciona métodos de logging con prefijos para mejor legibilidad
 */
export const logger = {
  info: (message: string) => console.log(`[INFO] ${message}`),
  error: (message: string) => console.error(`[ERROR] ${message}`),
  debug: (message: string) => console.debug(`[DEBUG] ${message}`),
  step: (message: string) => console.log(`[STEP] ➜ ${message}`),
  success: (message: string) => console.log(`[SUCCESS] ✅ ${message}`),
};
