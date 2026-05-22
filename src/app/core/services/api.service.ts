import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '@environments/environment';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          httpParams = httpParams.set(key, String(value));
        }
      });
    }
    const response = await firstValueFrom(
      this.http.get<ApiResponse<T>>(`${this.baseUrl}${path}`, { params: httpParams })
    );
    return response.data;
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const response = await firstValueFrom(
      this.http.post<ApiResponse<T>>(`${this.baseUrl}${path}`, body ?? {})
    );
    return response.data;
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const response = await firstValueFrom(
      this.http.patch<ApiResponse<T>>(`${this.baseUrl}${path}`, body ?? {})
    );
    return response.data;
  }

  async delete<T>(path: string): Promise<T> {
    const response = await firstValueFrom(
      this.http.delete<ApiResponse<T>>(`${this.baseUrl}${path}`)
    );
    return response.data;
  }

  async upload<T>(path: string, file: File, fieldName = 'file'): Promise<T> {
    const formData = new FormData();
    formData.append(fieldName, file);
    const response = await firstValueFrom(
      this.http.post<ApiResponse<T>>(`${this.baseUrl}${path}`, formData)
    );
    return response.data;
  }
}
