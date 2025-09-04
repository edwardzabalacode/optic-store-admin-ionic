import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, from, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../shared/models/api-response.interface';
import { Order } from '../../../shared/models/order.interface';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.API_URL}/orders`;
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  getOrders(page: number = 1, pageSize: number = 10): Observable<ApiResponse<Order>> {
    const params = new URLSearchParams({
      'pagination[page]': page.toString(),
      'pagination[pageSize]': pageSize.toString(),
      'populate': '*'
    });

    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<Order>>(
          `${this.apiUrl}?${params.toString()}`,
          headers
        )
      )
    );
  }

  getOrderById(id: string): Observable<any> {
    const params = new URLSearchParams({
      'populate[order_items][populate][variant][populate][0]': 'images',
      'populate[order_items][populate][variant][populate][1]': 'colors',
      'populate[order_items][populate][product]': '*',
      'populate[order_items][populate][lens_type]': '*',
      'populate[order_items][populate][lens_usage]': '*',
      'populate[order_items][populate][lens_package]': '*',
      'populate[order_items][populate][lens_options]': '*',
      'populate[shipping_method]': '*'
    });

    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<any>(
          `${this.apiUrl}/${id}?${params.toString()}`,
          headers
        )
      )
    );
  }

  updateOrderStatus(id: string, status: string): Observable<Order> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.put<{data: Order}>(
          `${this.apiUrl}/${id}`,
          { data: { status_order: status } },
          headers
        )
      ),
      map(response => response.data)
    );
  }
} 