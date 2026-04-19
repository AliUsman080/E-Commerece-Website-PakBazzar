export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'customer';
  phone?: string;
  address?: string;
  walletBalance?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  createdAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  products: OrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  createdAt: Date;
  paymentMethod?: PaymentMethod;
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  transactionId?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SalesData {
  month: string;
  sales: number;
  orders: number;
}

export type PaymentMethod = 'easypaisa' | 'jazzcash' | 'card' | 'cod';

export interface Transaction {
  id: string;
  orderId?: string;
  userId: string;
  amount: number;
  type: 'payment' | 'refund' | 'topup';
  method: PaymentMethod;
  status: 'pending' | 'completed' | 'failed';
  accountDetails: {
    accountNumber?: string;
    accountTitle?: string;
    cardLast4?: string;
    phoneNumber?: string;
  };
  createdAt: Date;
  description: string;
}

export interface Wallet {
  userId: string;
  balance: number;
  easypaisaNumber?: string;
  jazzcashNumber?: string;
}
