import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardData, DashboardResponse } from '../../../shared/models/dashboard.interface';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = environment.API_URL;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getDashboardData(): Observable<DashboardResponse> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<DashboardResponse>(`${this.apiUrl}/dashboard`, headers))
    );
  }

  getDailyOrders(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfDay())
      .set('fields', 'id');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/orders`, {
        ...headers,
        params
      })),
      map(response => response.meta?.pagination?.total || 0)
    );
  }

  getMonthlyOrders(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfMonth())
      .set('fields', 'id');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/orders`, {
        ...headers,
        params
      })),
      map(response => response.meta?.pagination?.total || 0)
    );
  }

  getDailyRevenue(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfDay())
      .set('fields', 'total');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/orders`, {
        ...headers,
        params
      })),
      map(response => {
        if (!response.data) return 0;
        return response.data.reduce((sum: number, order: any) => {
          const total = order?.total || 0;
          return sum + total;
        }, 0);
      })
    );
  }

  getMonthlyRevenue(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfMonth())
      .set('fields', 'total');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/orders`, {
        ...headers,
        params
      })),
      map(response => {
        if (!response.data) return 0;
        return response.data.reduce((sum: number, order: any) => {
          const total = order?.total || 0;
          return sum + total;
        }, 0);
      })
    );
  }

  getDailyUsers(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfDay())
      .set('fields', 'id');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/users`, {
        ...headers,
        params
      })),
      map(response => response.length || 0)
    );
  }

  getMonthlyUsers(): Observable<number> {
    const params = new HttpParams()
      .set('filters[createdAt][$gte]', this.getStartOfMonth())
      .set('fields', 'id');
    
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<any>(`${this.apiUrl}/users`, {
        ...headers,
        params
      })),
      map(response => response.length || 0)
    );
  }

  private getStartOfDay(): string {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.toISOString();
  }

  private getStartOfMonth(): string {
    const date = new Date();
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
    return date.toISOString();
  }
} 