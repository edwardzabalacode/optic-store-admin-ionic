import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
  }

  public async setItem(key: string, value: any): Promise<any> {
    if (!this._storage) {
      localStorage.setItem(key, JSON.stringify(value));
      return Promise.resolve();
    }
    return this._storage.set(key, value);
  }

  public async getItem(key: string): Promise<any> {
    if (this._storage) {
      return this._storage.get(key);
    }
    const item = localStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item);
    } catch {
      return item;
    }
  }

  public removeItem(key: string): Promise<any> {
    if (!this._storage) {
      return Promise.resolve(localStorage.removeItem(key));
    }
    return this._storage.remove(key);
  }

  public clear(): Promise<void> {
    if (!this._storage) {
      localStorage.clear();
      return Promise.resolve();
    }
    return this._storage.clear();
  }
}