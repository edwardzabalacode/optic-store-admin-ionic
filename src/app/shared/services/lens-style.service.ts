import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LensStyle } from '../models/lens-style.interface';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse } from '../models/api-response.interface';
@Injectable({
  providedIn: 'root'
})
export class LensStyleService {
  private apiUrl = `${environment.API_URL}/lens-styles`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getLensStyles(): Observable<LensStyle[]> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<ApiResponse<LensStyle>>(this.apiUrl, headers)),
      map((response) => response.data)
    );
  }

  getLensStyle(id: number): Observable<LensStyle> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => this.http.get<LensStyle>(`${this.apiUrl}/${id}`, headers))
    );
  }
} 