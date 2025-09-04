import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { LensType } from '../../../shared/models/lens-type.interface';

@Injectable({
  providedIn: 'root'
})
export class LensTypeService {
  private apiUrl = `${environment.API_URL}/lens-types`;
  private uploadUrl = `${environment.API_URL}/upload`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getLensTypes(): Observable<ApiResponse<LensType>> {
    const params = new HttpParams().set('populate', 'image');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensType>>(this.apiUrl, {
        ...headers,
        params
      }))
    );
  }

  getLensTypeById(id: number): Observable<ApiResponse<LensType>> {
    const params = new HttpParams().set('populate', 'image');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensType>>(`${this.apiUrl}/${id}`, {
        ...headers,
        params
      }))
    );
  }

  createLensType(lensType: Partial<LensType>): Observable<ApiResponse<LensType>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<LensType>>(this.apiUrl, { data: lensType }, headers))
    );
  }

  updateLensType(id: number, lensType: Partial<LensType>): Observable<ApiResponse<LensType>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<LensType>>(`${this.apiUrl}/${id}`, { data: lensType }, headers))
    );
  }

  deleteLensType(id: number): Observable<ApiResponse<LensType>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<ApiResponse<LensType>>(`${this.apiUrl}/${id}`, headers))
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