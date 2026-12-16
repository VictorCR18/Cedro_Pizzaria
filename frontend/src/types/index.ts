export type CategoryType = 'PIZZA' | 'GALETO' | 'SORVETE' | 'BEBIDA';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  slug: string;
  _count?: {
    products: number;
  };
  availableProductCount?: number;
  products?: Product[];
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  isAvailable: boolean;
  isBestSeller?: boolean;
  orderedQuantityLast30Days?: number;
  category?: Category;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'PENDENTE' | 'EM_PREPARO' | 'EM_ENTREGA' | 'CONCLUIDO' | 'CANCELADO';

export type PaymentMethod = 'PIX' | 'CARTAO_ENTREGA' | 'DINHEIRO';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  observation: string | null;
  price: number;
  product?: Product;
  createdAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: PaymentMethod;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  whatsappUrl?: string;
}

export type WhatsAppNotificationResult = 'sent' | 'skipped' | 'failed';

export interface OrderTracking {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export type UpdateOrderStatusResponse = Order & {
  whatsappNotification?: WhatsAppNotificationResult;
};

export interface AdminNotification {
  id: string;
  type: 'new-order';
  title: string;
  description: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface OrderStats {
  totalRevenue: number;
  totalOrders: number;
  avgTicket: number;
  ordersByStatus: Record<OrderStatus, number>;
}

export interface SalesChartPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  observation: string;
}

export interface CheckoutFormData {
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: PaymentMethod;
  deliveryFee: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    productId: string;
    quantity: number;
    observation?: string;
  }>;
  deliveryFee: number;
}

export const CATEGORY_LABELS: Record<CategoryType, string> = {
  PIZZA: 'Pizzas',
  GALETO: 'Galeto',
  SORVETE: 'Sorvetes',
  BEBIDA: 'Bebidas',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  PIX: 'Pix',
  CARTAO_ENTREGA: 'Cartão na entrega',
  DINHEIRO: 'Dinheiro',
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDENTE: 'Pendente',
  EM_PREPARO: 'Em preparo',
  EM_ENTREGA: 'Em entrega',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDENTE: 'badge-yellow',
  EM_PREPARO: 'badge-blue',
  EM_ENTREGA: 'badge-purple',
  CONCLUIDO: 'badge-green',
  CANCELADO: 'badge-red',
};