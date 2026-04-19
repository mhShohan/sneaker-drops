export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface Drop {
  id: string;
  name: string;
  description: string | null;
  price: string; // Decimal comes as string from API
  imageUrl: string | null;
  totalStock: number;
  availableStock: number;
  status: 'UPCOMING' | 'ACTIVE' | 'SOLD_OUT';
  dropStartsAt: string;
  createdAt: string;
  updatedAt: string;
  recentPurchases: RecentPurchase[];
}

export interface RecentPurchase {
  id: string;
  username: string;
  purchasedAt: string;
}

export interface Reservation {
  id: string;
  userId: string;
  dropId: string;
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED';
  expiresAt: string;
  createdAt: string;
  drop?: { name: string };
}
