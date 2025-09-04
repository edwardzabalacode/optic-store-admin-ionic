import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { LensOption } from '../../../shared/models/lens-option.interface';
import { LensPackage } from '../../../shared/models/lens-package.interface';

@Injectable({
  providedIn: 'root'
})
export class LensOptionService {
  private apiUrl = `${environment.API_URL}/lens-options`;
  private lensPackagesUrl = `${environment.API_URL}/lens-packages`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getLensOptions(): Observable<ApiResponse<LensOption>> {
    const params = new HttpParams()
      .set('populate[0]', 'lens_packages');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensOption>>(this.apiUrl, {
        ...headers,
        params
      }))
    );
  }

  getLensOptionById(id: number): Observable<ApiResponse<LensOption>> {
    const params = new HttpParams()
      .set('populate[0]', 'lens_packages');
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensOption>>(`${this.apiUrl}/${id}`, {
        ...headers,
        params
      }))
    );
  }

  getLensPackages(): Observable<ApiResponse<LensPackage>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensPackage>>(this.lensPackagesUrl, headers))
    );
  }

  createLensOption(lensOption: Partial<LensOption>): Observable<ApiResponse<LensOption>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.post<ApiResponse<LensOption>>(this.apiUrl, { data: lensOption }, headers))
    );
  }

  updateLensOption(id: string, lensOption: Partial<LensOption>): Observable<ApiResponse<LensOption>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.put<ApiResponse<LensOption>>(`${this.apiUrl}/${id}`, { data: lensOption }, headers))
    );
  }

  deleteLensOption(id: string): Observable<ApiResponse<LensOption>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.delete<ApiResponse<LensOption>>(`${this.apiUrl}/${id}`, headers))
    );
  }
} 