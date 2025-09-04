import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, from, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Material } from '../models/material.interface';
import { ApiResponse } from '../models/api-response.interface';
import { AuthService } from '../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  private apiUrl = `${environment.API_URL}/materials`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getMaterials(): Observable<Material[]> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Material>>(this.apiUrl, headers)),
      map(response => response.data)
    );
  }

  getMaterial(id: number): Observable<Material> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<Material>>(`${this.apiUrl}/${id}`, headers)),
      map(response => response.data[0])
    );
  }
} 