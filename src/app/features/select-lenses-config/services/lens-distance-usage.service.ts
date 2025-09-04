import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { AuthService } from '../../../core/services/auth.service';
import { LensDistanceUsage } from '../../../shared/models/lens-distance-usage.interface';

@Injectable({
  providedIn: 'root'
})
export class LensDistanceUsageService {
  private apiUrl = `${environment.API_URL}/lens-distance-usages`;
  private uploadUrl = `${environment.API_URL}/upload`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getLensDistanceUsages(): Observable<ApiResponse<LensDistanceUsage>> {
    const params = new HttpParams()
      .set('populate[0]', 'image')
      .set('populate[1]', 'lens_usages');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensDistanceUsage>>(this.apiUrl, {
        ...headers,
        params
      }))
    );
  }

  getLensDistanceUsageById(id: number): Observable<ApiResponse<LensDistanceUsage>> {
    const params = new HttpParams()
      .set('populate[0]', 'image')
      .set('populate[1]', 'lens_usages');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensDistanceUsage>>(`${this.apiUrl}/${id}`, {
        ...headers,
        params
      }))
    );
  }

  createLensDistanceUsage(lensDistanceUsage: Partial<LensDistanceUsage>): Observable<ApiResponse<LensDistanceUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<LensDistanceUsage>>(this.apiUrl, { data: lensDistanceUsage }, headers))
    );
  }

  updateLensDistanceUsage(id: number, lensDistanceUsage: Partial<LensDistanceUsage>): Observable<ApiResponse<LensDistanceUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<LensDistanceUsage>>(`${this.apiUrl}/${id}`, { data: lensDistanceUsage }, headers))
    );
  }

  deleteLensDistanceUsage(id: number): Observable<ApiResponse<LensDistanceUsage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<ApiResponse<LensDistanceUsage>>(`${this.apiUrl}/${id}`, headers))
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