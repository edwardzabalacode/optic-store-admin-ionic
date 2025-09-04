import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Gender } from '../models/gender.interface';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class GenderService {
  private apiUrl = `${environment.API_URL}/genders`;
  private http = inject(HttpClient);

  getGenders(): Observable<Gender[]> {
    return this.http.get<ApiResponse<Gender>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getGender(id: number): Observable<Gender> {
    return this.http.get<ApiResponse<Gender>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data[0])
    );
  }
} 