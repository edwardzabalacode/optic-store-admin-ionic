import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Size } from '../models/size.interface';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class SizeService {
  private apiUrl = `${environment.API_URL}/sizes`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getSizes(): Observable<Size[]> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<Size>>(this.apiUrl, headers)
      ),
      map((response) => response.data)
    );
  }

  getSize(id: number): Observable<Size> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<Size>(`${this.apiUrl}/${id}`, headers)
      )
    );
  }
} 