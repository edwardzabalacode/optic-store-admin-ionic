import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { LensPackage } from '../../../shared/models/lens-package.interface';

@Injectable({
  providedIn: 'root'
})
export class LensPackageService {
  private apiUrl = `${environment.API_URL}/lens-packages`;
  private uploadUrl = `${environment.API_URL}/upload`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getLensPackages(): Observable<ApiResponse<LensPackage>> {
    const params = new HttpParams().set('populate', 'image');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensPackage>>(this.apiUrl, {
        ...headers,
        params
      }))
    );
  }

  getLensPackageById(id: number): Observable<ApiResponse<LensPackage>> {
    const params = new HttpParams().set('populate', 'image');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensPackage>>(`${this.apiUrl}/${id}`, {
        ...headers,
        params
      }))
    );
  }

  createLensPackage(lensPackage: Partial<LensPackage>): Observable<ApiResponse<LensPackage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<LensPackage>>(this.apiUrl, { data: lensPackage }, headers))
    );
  }

  updateLensPackage(id: string, lensPackage: Partial<LensPackage>): Observable<ApiResponse<LensPackage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<LensPackage>>(`${this.apiUrl}/${id}`, { data: lensPackage }, headers))
    );
  }

  deleteLensPackage(id: number): Observable<ApiResponse<LensPackage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<ApiResponse<LensPackage>>(`${this.apiUrl}/${id}`, headers))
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