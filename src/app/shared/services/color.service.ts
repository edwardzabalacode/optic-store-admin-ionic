import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { Color } from '../models/color.interface';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class ColorService {
  private apiUrl = `${environment.API_URL}/colors`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getColors(): Observable<ApiResponse<Color>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Color>>(this.apiUrl, headers))
    );
  }

  getColor(id: string): Observable<ApiResponse<Color>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Color>>(`${this.apiUrl}/${id}`, headers))
    );
  }

  createColor(color: Partial<Color>): Observable<ApiResponse<Color>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<Color>>(this.apiUrl, {
        data: color
      }, headers))
    );
  }

  updateColor(id: string, color: Partial<Color>): Observable<ApiResponse<Color>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<Color>>(`${this.apiUrl}/${id}`, {
        data: color
      }, headers))
    );
  }

  deleteColor(id: string): Observable<void> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<void>(`${this.apiUrl}/${id}`, headers))
    );
  }
} 