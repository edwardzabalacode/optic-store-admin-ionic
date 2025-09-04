import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, from, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Brand } from '../models/brand.interface';
import { ApiResponse } from '../models/api-response.interface';
import { AuthService } from '../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class BrandService {
  private apiUrl = `${environment.API_URL}/brands`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getBrands(): Observable<Brand[]> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Brand>>(this.apiUrl, headers)),
      map(response => response.data)
    );
  }

  getBrand(id: number): Observable<Brand> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Brand>>(`${this.apiUrl}/${id}`, headers)),
      map(response => response.data[0])
    );
  }
} 