import { User, Product, Order, SalesData, Transaction } from '../types';

// Sample Users
export const users: User[] = [
  {
    id: '1',
    email: 'admin@pakbazaar.pk',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    phone: '+92-300-1234567',
    address: 'Karachi, Pakistan',
    walletBalance: 0
  },
  {
    id: '2',
    email: 'customer@gmail.com',
    password: 'customer123',
    name: 'Ahmed Khan',
    role: 'customer',
    phone: '+92-301-9876543',
    address: 'Lahore, Pakistan',
    walletBalance: 50000
  }
];

// Sample Products with Pakistani pricing
export const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Latest Samsung flagship with S-Pen, 256GB storage, 12GB RAM',
    price: 449999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400',
    stock: 25,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    name: 'Apple iPhone 15 Pro Max',
    description: 'A17 Pro chip, 256GB, Titanium design, Premium smartphone',
    price: 524999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
    stock: 18,
    createdAt: new Date('2024-01-10')
  },
  {
    id: '3',
    name: 'Men\'s Kurta Shalwar (Premium Cotton)',
    description: 'Traditional Pakistani dress, Premium quality cotton, Multiple colors available',
    price: 4999,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400',
    stock: 150,
    createdAt: new Date('2024-02-01')
  },
  {
    id: '4',
    name: 'Women\'s Embroidered Lawn Suit',
    description: 'Beautiful embroidered 3-piece suit, Premium lawn fabric',
    price: 8999,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400',
    stock: 80,
    createdAt: new Date('2024-02-05')
  },
  {
    id: '5',
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry leading noise cancellation, 30hr battery, Premium sound',
    price: 64999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    stock: 45,
    createdAt: new Date('2024-01-20')
  },
  {
    id: '6',
    name: 'Pakistani Basmati Rice (5kg)',
    description: 'Premium quality aged basmati rice, Perfect for biryani & pulao',
    price: 2499,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    stock: 200,
    createdAt: new Date('2024-02-10')
  },
  {
    id: '7',
    name: 'Dell XPS 15 Laptop',
    description: 'Intel i7, 16GB RAM, 512GB SSD, 15.6" 4K Display',
    price: 389999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=400',
    stock: 12,
    createdAt: new Date('2024-01-25')
  },
  {
    id: '8',
    name: 'Pure Desi Ghee (1kg)',
    description: '100% pure desi ghee from grass-fed cows, Traditional method',
    price: 3999,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
    stock: 100,
    createdAt: new Date('2024-02-08')
  },
  {
    id: '9',
    name: 'Casio G-Shock Watch',
    description: 'Water resistant, Shock resistant, Digital display',
    price: 18999,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    stock: 60,
    createdAt: new Date('2024-01-28')
  },
  {
    id: '10',
    name: 'Leather Wallet (Premium)',
    description: 'Genuine leather, Multiple card slots, RFID protection',
    price: 3499,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400',
    stock: 85,
    createdAt: new Date('2024-02-03')
  },
  {
    id: '11',
    name: 'Kids Gaming Console',
    description: 'Portable gaming console, 100+ built-in games, Rechargeable',
    price: 7999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400',
    stock: 40,
    createdAt: new Date('2024-02-12')
  },
  {
    id: '12',
    name: 'Sports Cricket Kit',
    description: 'Complete cricket set, Bat, balls, pads, gloves included',
    price: 12999,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400',
    stock: 30,
    createdAt: new Date('2024-02-15')
  },
  {
    id: '13',
    name: 'Infinix Hot 30',
    description: '8GB RAM, 128GB storage, 5000mAh battery, Best budget phone',
    price: 32999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    stock: 50,
    createdAt: new Date('2024-02-20')
  },
  {
    id: '14',
    name: 'Shan Biryani Masala (Pack of 6)',
    description: 'Authentic Pakistani biryani spice mix, Easy to cook',
    price: 899,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400',
    stock: 300,
    createdAt: new Date('2024-02-18')
  },
  {
    id: '15',
    name: 'Men\'s Peshawari Chappal',
    description: 'Handcrafted genuine leather, Traditional design, Durable',
    price: 5999,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    stock: 45,
    createdAt: new Date('2024-02-22')
  }
];

// Sample Orders
export const initialOrders: Order[] = [
  {
    id: 'ORD001',
    userId: '2',
    products: [
      { productId: '1', productName: 'Samsung Galaxy S24 Ultra', quantity: 1, price: 449999 },
      { productId: '5', productName: 'Sony WH-1000XM5 Headphones', quantity: 1, price: 64999 }
    ],
    total: 514998,
    status: 'delivered',
    customerName: 'Ahmed Khan',
    customerAddress: 'Lahore, Pakistan',
    customerPhone: '+92-301-9876543',
    createdAt: new Date('2024-01-20'),
    paymentMethod: 'jazzcash',
    paymentStatus: 'paid',
    transactionId: 'TXN001'
  },
  {
    id: 'ORD002',
    userId: '2',
    products: [
      { productId: '3', productName: "Men's Kurta Shalwar", quantity: 2, price: 4999 }
    ],
    total: 9998,
    status: 'shipped',
    customerName: 'Ahmed Khan',
    customerAddress: 'Lahore, Pakistan',
    customerPhone: '+92-301-9876543',
    createdAt: new Date('2024-02-01'),
    paymentMethod: 'easypaisa',
    paymentStatus: 'paid',
    transactionId: 'TXN002'
  },
  {
    id: 'ORD003',
    userId: '2',
    products: [
      { productId: '6', productName: 'Pakistani Basmati Rice (5kg)', quantity: 2, price: 2499 },
      { productId: '8', productName: 'Pure Desi Ghee (1kg)', quantity: 1, price: 3999 }
    ],
    total: 8997,
    status: 'processing',
    customerName: 'Ahmed Khan',
    customerAddress: 'Lahore, Pakistan',
    customerPhone: '+92-301-9876543',
    createdAt: new Date('2024-02-10'),
    paymentMethod: 'card',
    paymentStatus: 'paid',
    transactionId: 'TXN003'
  },
  {
    id: 'ORD004',
    userId: '2',
    products: [
      { productId: '2', productName: 'Apple iPhone 15 Pro Max', quantity: 1, price: 524999 }
    ],
    total: 524999,
    status: 'pending',
    customerName: 'Ahmed Khan',
    customerAddress: 'Lahore, Pakistan',
    customerPhone: '+92-301-9876543',
    createdAt: new Date('2024-02-15'),
    paymentMethod: 'cod',
    paymentStatus: 'pending'
  },
  {
    id: 'ORD005',
    userId: '2',
    products: [
      { productId: '7', productName: 'Dell XPS 15 Laptop', quantity: 1, price: 389999 }
    ],
    total: 389999,
    status: 'delivered',
    customerName: 'Ahmed Khan',
    customerAddress: 'Lahore, Pakistan',
    customerPhone: '+92-301-9876543',
    createdAt: new Date('2024-01-10'),
    paymentMethod: 'jazzcash',
    paymentStatus: 'paid',
    transactionId: 'TXN004'
  }
];

// Sample Transactions
export const initialTransactions: Transaction[] = [
  {
    id: 'TXN001',
    orderId: 'ORD001',
    userId: '2',
    amount: 514998,
    type: 'payment',
    method: 'jazzcash',
    status: 'completed',
    accountDetails: {
      phoneNumber: '03019876543',
      accountTitle: 'Ahmed Khan'
    },
    createdAt: new Date('2024-01-20'),
    description: 'Payment for Order #ORD001'
  },
  {
    id: 'TXN002',
    orderId: 'ORD002',
    userId: '2',
    amount: 9998,
    type: 'payment',
    method: 'easypaisa',
    status: 'completed',
    accountDetails: {
      phoneNumber: '03019876543',
      accountTitle: 'Ahmed Khan'
    },
    createdAt: new Date('2024-02-01'),
    description: 'Payment for Order #ORD002'
  },
  {
    id: 'TXN003',
    orderId: 'ORD003',
    userId: '2',
    amount: 8997,
    type: 'payment',
    method: 'card',
    status: 'completed',
    accountDetails: {
      cardLast4: '4532',
      accountTitle: 'AHMED KHAN'
    },
    createdAt: new Date('2024-02-10'),
    description: 'Payment for Order #ORD003'
  },
  {
    id: 'TXN004',
    orderId: 'ORD005',
    userId: '2',
    amount: 389999,
    type: 'payment',
    method: 'jazzcash',
    status: 'completed',
    accountDetails: {
      phoneNumber: '03019876543',
      accountTitle: 'Ahmed Khan'
    },
    createdAt: new Date('2024-01-10'),
    description: 'Payment for Order #ORD005'
  },
  {
    id: 'TXN005',
    userId: '2',
    amount: 50000,
    type: 'topup',
    method: 'easypaisa',
    status: 'completed',
    accountDetails: {
      phoneNumber: '03019876543',
      accountTitle: 'Ahmed Khan'
    },
    createdAt: new Date('2024-02-20'),
    description: 'Wallet Top-up via Easypaisa'
  },
  {
    id: 'TXN006',
    userId: '2',
    amount: 25000,
    type: 'topup',
    method: 'jazzcash',
    status: 'completed',
    accountDetails: {
      phoneNumber: '03019876543',
      accountTitle: 'Ahmed Khan'
    },
    createdAt: new Date('2024-02-25'),
    description: 'Wallet Top-up via JazzCash'
  }
];

// Monthly Sales Data
export const monthlySalesData: SalesData[] = [
  { month: 'Aug 2024', sales: 1250000, orders: 45 },
  { month: 'Sep 2024', sales: 1580000, orders: 58 },
  { month: 'Oct 2024', sales: 1890000, orders: 72 },
  { month: 'Nov 2024', sales: 2450000, orders: 95 },
  { month: 'Dec 2024', sales: 3200000, orders: 128 },
  { month: 'Jan 2025', sales: 2890000, orders: 110 },
  { month: 'Feb 2025', sales: 1950000, orders: 75 }
];

// Categories
export const categories = [
  'Electronics',
  'Clothing',
  'Grocery',
  'Accessories',
  'Sports',
  'Home & Living',
  'Beauty',
  'Books'
];
