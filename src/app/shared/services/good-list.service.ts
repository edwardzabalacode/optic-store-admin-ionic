import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GoodList } from '../models/good-list.interface';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class GoodListService {
  private apiUrl = `${environment.API_URL}/good-lists`;
  private http = inject(HttpClient);

  getGoodLists(): Observable<GoodList[]> {
    return this.http.get<ApiResponse<GoodList>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getGoodList(id: number): Observable<ApiResponse<GoodList>> {
    return this.http.get<ApiResponse<GoodList>>(`${this.apiUrl}/${id}`);
  }

  createGoodList(goodList: Partial<GoodList>): Observable<ApiResponse<GoodList>> {
    return this.http.post<ApiResponse<GoodList>>(this.apiUrl, { data: goodList });
  }

  updateGoodList(id: number, goodList: Partial<GoodList>): Observable<ApiResponse<GoodList>> {
    return this.http.put<ApiResponse<GoodList>>(`${this.apiUrl}/${id}`, { data: goodList });
  }

  deleteGoodList(id: number): Observable<ApiResponse<GoodList>> {
    return this.http.delete<ApiResponse<GoodList>>(`${this.apiUrl}/${id}`);
  }

  // Método para subir imágenes
  uploadImage(formData: FormData): Observable<any> {
    return this.http.post(`${environment.API_URL}/upload`, formData);
  }
} 