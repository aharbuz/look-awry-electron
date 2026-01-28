import Store from 'electron-store';
import { SettingsStorage } from '../core';

/**
 * Electron-store based settings storage.
 * Persists settings to disk in the app's user data directory.
 */
export class ElectronStorage implements SettingsStorage {
  private store: Store;

  constructor() {
    this.store = new Store({
      name: 'settings',
    });
  }

  get<T>(key: string): T | undefined {
    return this.store.get(key) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this.store.set(key, value);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  /**
   * Clear all stored settings (for testing/reset)
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Get the path to the settings file (for debugging)
   */
  getPath(): string {
    return this.store.path;
  }
}
