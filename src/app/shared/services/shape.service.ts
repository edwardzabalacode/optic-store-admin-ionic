import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Shape } from '../models/shape.interface';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class ShapeService {
  private apiUrl = `${environment.API_URL}/shapes`;
  private http = inject(HttpClient);

  getShapes(): Observable<Shape[]> {
    return this.http.get<ApiResponse<Shape>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getShape(id: number): Observable<Shape> {
    return this.http.get<ApiResponse<Shape>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data[0])
    );
  }
} 