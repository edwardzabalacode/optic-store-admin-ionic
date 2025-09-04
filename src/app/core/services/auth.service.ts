import { Injectable, inject } from '@angular/core';
import { User } from '../models/user.interface';
import { environment } from '../../../environments/environment';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { StorageService } from './storage.service';

interface AuthResponse {
  jwt: string;
  user: User;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private url = `${environment.API_URL}/auth/local`;
  private ss = inject(StorageService);
  private http: HttpClient = inject(HttpClient)

  private loginTracker = new BehaviorSubject(false);
  private isInitialized = false;
  
  constructor() {}

  async initializeAuthState(): Promise<void> {
    if (this.isInitialized) return;
    
    const isLoggedIn = await this.checkIfLoggedIn();
    this.loginTracker.next(isLoggedIn);
    this.isInitialized = true;
  }

  loggedInStatus$ = this.loginTracker.asObservable();

  login(identifier: string, password: string) {
    return this.http.post<AuthResponse>(this.url, { identifier, password });
  }

  register(username: string, email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.url}/register`, {
      username,
      email,
      password,
    });
  }

  async checkIfLoggedIn(): Promise<boolean> {
    const loggedIn = await this.ss.getItem('loggedIn');
    const token = await this.ss.getItem('token');
    
    if (loggedIn !== 'true' || !token) {
      return false;
    }
    
    return this.isTokenValid(token);
  }

  private isTokenValid(token: string): boolean {
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  persistUser(resp: AuthResponse) {
    [
      ['userId', resp.user.id],
      ['userEmail', resp.user.email],
      ['username', resp.user.username],
      ['loggedIn', 'true'],
      ['token', resp.jwt],
    ].forEach((item) => this.ss.setItem(item[0], item[1]));
    this.loginTracker.next(true);
  }

  async getPersistedUser(): Promise<User> {
    return {
      id: (await this.ss.getItem('userId')) || '',
      username: (await this.ss.getItem('username')) || '',
      email: (await this.ss.getItem('userEmail')) || '',
    };
  }

  async getPersistedToken(): Promise<string> {
    return (await this.ss.getItem('token')) || '';
  }

  async logout(): Promise<void> {
    const items = ['userId', 'userEmail', 'username', 'loggedIn', 'token'];
    await Promise.all(items.map(item => this.ss.removeItem(item)));
    this.loginTracker.next(false);
  }

  async getAuthHeader() {
    const token = await this.getPersistedToken();
    return {
      headers: { Authorization: `Bearer ${token}` },
    };
  }
}
