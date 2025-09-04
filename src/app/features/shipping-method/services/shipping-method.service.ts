import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { ShippingMethod } from '../models/shipping-method.interface';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../../shared/models/api-response.interface';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ShippingMethodService {
  private apiUrl = `${environment.API_URL}/shipping-methods`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getShippingMethods(): Observable<ApiResponse<ShippingMethod>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<ShippingMethod>>(this.apiUrl, headers)
      )
    );
  }

  getShippingMethodById(id: number): Observable<ApiResponse<ShippingMethod>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<ShippingMethod>>(`${this.apiUrl}/${id}`, headers)
      )
    );
  }

  createShippingMethod(shippingMethod: Partial<ShippingMethod>): Observable<ApiResponse<ShippingMethod>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.post<ApiResponse<ShippingMethod>>(this.apiUrl, { data: shippingMethod }, headers)
      )
    );
  }

  updateShippingMethod(documentId: string, shippingMethod: Partial<ShippingMethod>): Observable<ApiResponse<ShippingMethod>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.put<ApiResponse<ShippingMethod>>(`${this.apiUrl}/${documentId}`, { data: shippingMethod }, headers)
      )
    );
  }

  deleteShippingMethod(id: number): Observable<ApiResponse<ShippingMethod>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.delete<ApiResponse<ShippingMethod>>(`${this.apiUrl}/${id}`, headers)
      )
    );
  }
} 