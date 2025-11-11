import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, from, switchMap } from 'rxjs';
import { Product } from '../models/product.interface';
import { ProductVariant } from '../models/product-variant.interface';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse } from '../models/api-response.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.API_URL}/products`;
  private variantsUrl = `${environment.API_URL}/product-variants`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getProducts(page: number = 1, pageSize: number = 10, onlyActive: boolean = false): Observable<ApiResponse<Product>> {
    const params: any = {
      'pagination[page]': page.toString(),
      'pagination[pageSize]': pageSize.toString(),
      'populate[0]': 'brand',
      'populate[1]': 'shape',
      'populate[2]': 'style',
      'populate[3]': 'material',
      'populate[4]': 'categories',
      'populate[5]': 'genders',
      'populate[6]': 'product_variants',
      'populate[7]': 'product_variants.colors',
      'populate[8]': 'product_variants.images',
      'populate[9]': 'product_reviews',
      'populate[10]': 'images',
      'populate[11]': 'lists',
      'populate[12]': 'sizes'
    };

    // Filter by active products only for public views
    if (onlyActive) {
      params['filters[active][$eq]'] = 'true';
    }

    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers =>
        this.http.get<ApiResponse<Product>>(this.apiUrl, {
          ...headers,
          params
        })
      )
    );
  }

  getProduct(id: string): Observable<Product[]> {
    const params = {
      'filters[id][$eq]': id,
      'populate[0]': 'brand',
      'populate[1]': 'shape',
      'populate[2]': 'style',
      'populate[3]': 'material',
      'populate[4]': 'categories',
      'populate[5]': 'genders',
      'populate[6]': 'product_variants',
      'populate[7]': 'product_variants.colors',
      'populate[8]': 'product_variants.images',
      'populate[9]': 'product_reviews',
      'populate[10]': 'images',
      'populate[11]': 'sizes',
      'populate[12]': 'lists'
    };

    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<Product>>(this.apiUrl, {
          ...headers,
          params
        })
      ),
      map((response) => response.data)
    );
  }
  

  createProduct(product: Partial<Product>): Observable<ApiResponse<Product>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.post<ApiResponse<Product>>(this.apiUrl, {
          data: product
        }, headers)
      )
    );
  }

  updateProduct(id: string, product: Partial<Product>): Observable<ApiResponse<Product>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, {
          data: product
        }, headers)
      )
    );
  }

  deleteProduct(id: string): Observable<void> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.delete<void>(`${this.apiUrl}/${id}`, headers)
      )
    );
  }

  // Métodos para variantes
  getProductVariants(productId: string): Observable<ApiResponse<ProductVariant[]>> {
    const params = {
      'filters[product][id]': productId,
      'populate[0]': 'colors',
      'populate[1]': 'images',
      'populate[2]': 'product'
    };
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.get<ApiResponse<ProductVariant[]>>(this.variantsUrl, {
          ...headers,
          params
        })
      )
    );
  }

  createProductVariant(variant: Partial<ProductVariant>): Observable<ApiResponse<ProductVariant>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.post<ApiResponse<ProductVariant>>(this.variantsUrl, {
          data: variant
        }, headers)
      )
    );
  }

  updateProductVariant(id: string, variant: Partial<ProductVariant>): Observable<ApiResponse<ProductVariant>> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.put<ApiResponse<ProductVariant>>(`${this.variantsUrl}/${id}`, {
          data: variant
        }, headers)
      )
    );
  }

  deleteProductVariant(id: string): Observable<void> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers => 
        this.http.delete<void>(`${this.variantsUrl}/${id}`, headers)
      )
    );
  }

  uploadImage(formData: FormData): Observable<any> {
    return from(this.authService.getAuthHeader()).pipe(
      switchMap(headers =>
        this.http.post(`${environment.API_URL}/upload`, formData, headers)
      )
    );
  }

  // Public method - Only returns active products (for frontend/public pages)
  getActiveProducts(page: number = 1, pageSize: number = 10): Observable<ApiResponse<Product>> {
    return this.getProducts(page, pageSize, true);
  }
} 