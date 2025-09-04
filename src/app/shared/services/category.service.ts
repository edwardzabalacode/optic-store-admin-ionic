import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category } from '../models/category.interface';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.API_URL}/categories`;
  private http = inject(HttpClient);

  getCategories(): Observable<Category[]> {
    return this.http.get<ApiResponse<Category>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getCategory(id: number): Observable<Category> {
    return this.http.get<ApiResponse<Category>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data[0])
    );
  }
} 