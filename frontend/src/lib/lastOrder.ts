const STORAGE_KEY = 'cedro-last-order';

export function saveLastOrderId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Armazenamento indisponível (modo privado, por exemplo)
  }
}

export function getLastOrderId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
