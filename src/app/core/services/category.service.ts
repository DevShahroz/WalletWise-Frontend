import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Category } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private api = inject(ApiService);

  list() {
    return this.api.get<Category[]>('/categories');
  }

  create(body: Record<string, unknown>) {
    return this.api.post<Category>('/categories', body);
  }

  update(id: string, body: Record<string, unknown>) {
    return this.api.patch<Category>(`/categories/${id}`, body);
  }

  delete(id: string) {
    return this.api.delete<{ message: string }>(`/categories/${id}`);
  }
}
