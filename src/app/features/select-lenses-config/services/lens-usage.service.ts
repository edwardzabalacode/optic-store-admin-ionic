import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { LensUsage } from '../../../shared/models/lens-usage.interface';

@Injectable({
  providedIn: 'root'
})
export class LensUsageService {
  private apiUrl = `${environment.API_URL}/lens-usages`;
  private uploadUrl = `${environment.API_URL}/upload`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getLensUsages(): Observable<ApiResponse<LensUsage>> {
    const params = new HttpParams()
      .set('populate[0]', 'image')
      .set('populate[1]', 'lens_types');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensUsage>>(this.apiUrl, {
        ...headers,
        params
      }))
    );
  }

  getLensUsage(id: number): Observable<ApiResponse<LensUsage>> {
    const params = new HttpParams()
      .set('populate[0]', 'image')
      .set('populate[1]', 'lens_types');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensUsage>>(`${this.apiUrl}/${id}`, {
        ...headers,
        params
      }))
    );
  }

  createLensUsage(lensUsage: Partial<LensUsage>): Observable<ApiResponse<LensUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<LensUsage>>(this.apiUrl, { data: lensUsage }, headers))
    );
  }

  updateLensUsage(id: number, lensUsage: Partial<LensUsage>): Observable<ApiResponse<LensUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<LensUsage>>(`${this.apiUrl}/${id}`, { data: lensUsage }, headers))
    );
  }

  deleteLensUsage(id: number): Observable<ApiResponse<LensUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<ApiResponse<LensUsage>>(`${this.apiUrl}/${id}`, headers))
    );
  }

  uploadImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('files', file);

    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post(this.uploadUrl, formData, headers))
    );
  }
} 