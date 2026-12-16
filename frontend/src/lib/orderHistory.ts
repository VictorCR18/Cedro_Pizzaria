const STORAGE_KEY = 'cedro-orders';
const LEGACY_KEY = 'cedro-last-order';
const MAX_ORDERS = 10;

const HISTORY_UPDATED_EVENT = 'cedro-orders-updated';

function normalizeIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];

  return Array.from(
    new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))
  ).slice(0, MAX_ORDERS);
}

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeIds(JSON.parse(raw));
    }

    const legacyId = localStorage.getItem(LEGACY_KEY);
    if (legacyId) {
      const migrated = [legacyId];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      localStorage.removeItem(LEGACY_KEY);
      return migrated;
    }
  } catch {
    // Armazenamento indisponível ou conteúdo inválido
  }

  return [];
}

function writeIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(HISTORY_UPDATED_EVENT));
  } catch {
    // Armazenamento indisponível (modo privado, por exemplo)
  }
}

export function getOrderIds(): string[] {
  return readIds();
}

export function saveOrderId(id: string): void {
  const ids = readIds().filter((existingId) => existingId !== id);
  writeIds([id, ...ids].slice(0, MAX_ORDERS));
}

export function removeOrderId(id: string): string[] {
  const ids = readIds().filter((existingId) => existingId !== id);
  writeIds(ids);
  return ids;
}

export function clearOrderHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
    window.dispatchEvent(new Event(HISTORY_UPDATED_EVENT));
  } catch {
    // Armazenamento indisponível
  }
}

export { HISTORY_UPDATED_EVENT };
