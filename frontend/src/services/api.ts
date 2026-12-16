import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type {
  Category,
  Product,
  Order,
  OrderTracking,
  UpdateOrderStatusResponse,
  PaginatedResponse,
  OrderStats,
  SalesChartPoint,
  CreateOrderInput,
} from '../types';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

if (import.meta.env.PROD && !/^https?:\/\//i.test(configuredApiUrl ?? '')) {
  throw new Error('Configure VITE_API_URL com a URL pública do backend para produção.');
}

const API_URL = configuredApiUrl
  ? configuredApiUrl.endsWith('/api')
    ? configuredApiUrl
    : `${configuredApiUrl}/api`
  : '/api';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/admin/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('cedro_admin_token', token);
    } else {
      localStorage.removeItem('cedro_admin_token');
    }
  }

  getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('cedro_admin_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cedro_admin_token');
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Auth
  async login(password: string): Promise<{ token: string; expiresIn: string }> {
    const { data } = await this.client.post('/auth/login', { password });
    this.setToken(data.token);
    return data;
  }

  async logout(): Promise<void> {
    this.clearToken();
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await this.client.put('/auth/password', { currentPassword, newPassword });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const { data } = await this.client.get<Category[]>('/categories');
    return Array.isArray(data) ? data : [];
  }

  async getCategory(id: string): Promise<Category> {
    const { data } = await this.client.get<Category>(`/categories/${id}`);
    return data;
  }

  async createCategory(category: { name: string; type: string; slug: string }): Promise<Category> {
    const { data } = await this.client.post<Category>('/categories', category);
    return data;
  }

  async updateCategory(id: string, category: Partial<{ name: string; type: string; slug: string }>): Promise<Category> {
    const { data } = await this.client.put<Category>(`/categories/${id}`, category);
    return data;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.client.delete(`/categories/${id}`);
  }

  // Products
  async getProducts(params?: {
    categoryId?: string;
    categoryType?: string;
    isAvailable?: boolean;
    search?: string;
    sortBy?: 'popular';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Product>> {
    const { data } = await this.client.get<PaginatedResponse<Product>>('/products', { params });
    return data;
  }

  async getProduct(id: string): Promise<Product> {
    const { data } = await this.client.get<Product>(`/products/${id}`);
    return data;
  }

  async createProduct(product: {
    name: string;
    description: string;
    price: number;
    imageUrl?: string;
    categoryId: string;
    isAvailable?: boolean;
  }): Promise<Product> {
    const { data } = await this.client.post<Product>('/products', product);
    return data;
  }

  async updateProduct(id: string, product: Partial<{
    name: string;
    description: string;
    price: number;
    imageUrl?: string | null;
    categoryId: string;
    isAvailable: boolean;
  }>): Promise<Product> {
    const { data } = await this.client.put<Product>(`/products/${id}`, product);
    return data;
  }

  async deleteProduct(id: string): Promise<void> {
    await this.client.delete(`/products/${id}`);
  }

  // Orders
  async createOrder(order: CreateOrderInput): Promise<Order & { whatsappUrl: string }> {
    const { data } = await this.client.post<Order & { whatsappUrl: string }>('/orders', order);
    return data;
  }

  async getOrders(params?: {
    status?: string;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Order>> {
    const { data } = await this.client.get<PaginatedResponse<Order>>('/orders', { params });
    return data;
  }

  async getOrder(id: string): Promise<Order> {
    const { data } = await this.client.get<Order>(`/orders/${id}`);
    return data;
  }

  async getOrderTracking(id: string): Promise<OrderTracking> {
    const { data } = await this.client.get<OrderTracking>(`/orders/${id}/tracking`);
    return data;
  }

  async updateOrderStatus(id: string, status: string): Promise<UpdateOrderStatusResponse> {
    const { data } = await this.client.patch<UpdateOrderStatusResponse>(`/orders/${id}/status`, { status });
    return data;
  }

  async getOrderStats(): Promise<OrderStats> {
    const { data } = await this.client.get<OrderStats>('/orders/stats');
    return data;
  }

  async getSalesChart(): Promise<SalesChartPoint[]> {
    const { data } = await this.client.get<SalesChartPoint[]>('/orders/chart');
    return data;
  }

  // Upload imagem (Cloudflare Images via backend)
  async uploadImage(file: File): Promise<{ id: string; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await this.client.post<{ id: string; url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }

  async deleteUploadedImage(id: string): Promise<void> {
    await this.client.delete(`/upload/${encodeURIComponent(id)}`);
  }
}

export const api = new ApiClient();