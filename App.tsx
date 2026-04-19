import { useState, useEffect } from 'react';
import { User, Product, Order, CartItem, Transaction, PaymentMethod, SalesData } from './types';
import { users, initialProducts, initialOrders, initialTransactions, monthlySalesData, categories } from './data/store';

// Format Pakistani Rupees
const formatPKR = (amount: number): string => {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
};

// Generate unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Payment Method Labels
const paymentMethodLabels: Record<PaymentMethod, string> = {
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  card: 'ATM/Debit Card',
  cod: 'Cash on Delivery'
};

// Payment Method Colors
const paymentMethodColors: Record<PaymentMethod, string> = {
  easypaisa: 'bg-green-600',
  jazzcash: 'bg-red-600',
  card: 'bg-blue-600',
  cod: 'bg-yellow-600'
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentView, setCurrentView] = useState<string>('home');
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showTopup, setShowTopup] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Load from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('pakbazaar_user');
    const savedProducts = localStorage.getItem('pakbazaar_products');
    const savedOrders = localStorage.getItem('pakbazaar_orders');
    const savedCart = localStorage.getItem('pakbazaar_cart');
    const savedTransactions = localStorage.getItem('pakbazaar_transactions');
    
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (user) localStorage.setItem('pakbazaar_user', JSON.stringify(user));
    else localStorage.removeItem('pakbazaar_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('pakbazaar_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('pakbazaar_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('pakbazaar_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('pakbazaar_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const login = (email: string, password: string): boolean => {
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      setShowLogin(false);
      showNotification(`Welcome back, ${foundUser.name}!`);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setCurrentView('home');
    showNotification('Logged out successfully!');
  };

  const register = (name: string, email: string, password: string, phone: string, address: string): boolean => {
    if (users.find(u => u.email === email)) {
      return false;
    }
    const newUser: User = {
      id: generateId(),
      name,
      email,
      password,
      role: 'customer',
      phone,
      address,
      walletBalance: 0
    };
    users.push(newUser);
    setUser(newUser);
    setShowRegister(false);
    showNotification('Registration successful! Welcome to PakBazaar!');
    return true;
  };

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    showNotification(`${product.name} added to cart!`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.product.id !== productId));
    } else {
      setCart(cart.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Process Payment
  const processPayment = (method: PaymentMethod, accountDetails: Transaction['accountDetails']): boolean => {
    if (!user) return false;

    const transactionId = generateId();
    const orderId = `ORD${Date.now().toString().slice(-6)}`;

    // Create transaction
    const transaction: Transaction = {
      id: transactionId,
      orderId,
      userId: user.id,
      amount: cartTotal,
      type: 'payment',
      method,
      status: method === 'cod' ? 'pending' : 'completed',
      accountDetails,
      createdAt: new Date(),
      description: method === 'cod' ? 'Cash on Delivery' : `Payment via ${paymentMethodLabels[method]}`
    };

    // Create order
    const order: Order = {
      id: orderId,
      userId: user.id,
      products: cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      })),
      total: cartTotal,
      status: 'pending',
      customerName: user.name,
      customerAddress: user.address || 'Not provided',
      customerPhone: user.phone || 'Not provided',
      createdAt: new Date(),
      paymentMethod: method,
      paymentStatus: method === 'cod' ? 'pending' : 'paid',
      transactionId
    };

    // Update stock
    cart.forEach(item => {
      setProducts(prev => prev.map(p => 
        p.id === item.product.id 
          ? { ...p, stock: p.stock - item.quantity }
          : p
      ));
    });

    setTransactions(prev => [...prev, transaction]);
    setOrders(prev => [...prev, order]);
    setCart([]);
    setShowPayment(false);
    setCurrentView('orders');
    showNotification(`Order placed successfully! ${method === 'cod' ? 'Pay on delivery' : 'Payment completed via ' + paymentMethodLabels[method]}`);
    return true;
  };

  // Top-up Wallet
  const topupWallet = (amount: number, method: PaymentMethod, accountDetails: Transaction['accountDetails']) => {
    if (!user) return;

    const transactionId = generateId();
    const transaction: Transaction = {
      id: transactionId,
      userId: user.id,
      amount,
      type: 'topup',
      method,
      status: 'completed',
      accountDetails,
      createdAt: new Date(),
      description: `Wallet Top-up via ${paymentMethodLabels[method]}`
    };

    setUser(prev => prev ? { ...prev, walletBalance: (prev.walletBalance || 0) + amount } : null);
    setTransactions(prev => [...prev, transaction]);
    setShowTopup(false);
    showNotification(`Rs. ${amount.toLocaleString()} added to your wallet!`);
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Admin Stats
  const totalSales = orders.reduce((sum, o) => o.paymentStatus === 'paid' ? sum + o.total : sum, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-pulse">
          {notification}
        </div>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('home')}>
              <div className="bg-white p-2 rounded-lg">
                <svg className="w-8 h-8 text-emerald-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold">PakBazaar</h1>
                <p className="text-xs text-emerald-100">Pakistan's Premium Online Store</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <span className="hidden md:block">Assalam o Alaikum, {user.name}</span>
                  {user.role === 'admin' ? (
                    <button onClick={() => setCurrentView('admin')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg">
                      Admin Panel
                    </button>
                  ) : (
                    <>
                      <button onClick={() => setCurrentView('wallet')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center gap-2">
                        <span>Wallet: {formatPKR(user.walletBalance || 0)}</span>
                      </button>
                      <button onClick={() => setCurrentView('transactions')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg">
                        Transactions
                      </button>
                      <button onClick={() => setCurrentView('orders')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg">
                        My Orders
                      </button>
                    </>
                  )}
                  <button onClick={() => setCurrentView('cart')} className="relative bg-white/20 hover:bg-white/30 p-2 rounded-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cart.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                    )}
                  </button>
                  <button onClick={logout} className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setShowLogin(true)} className="bg-white text-emerald-600 hover:bg-emerald-50 px-6 py-2 rounded-lg font-semibold">
                    Login
                  </button>
                  <button onClick={() => setShowRegister(true)} className="bg-emerald-700 hover:bg-emerald-800 px-6 py-2 rounded-lg font-semibold">
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Home View */}
        {currentView === 'home' && (
          <>
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl p-8 mb-8 text-white">
              <h2 className="text-4xl font-bold mb-4">Welcome to PakBazaar!</h2>
              <p className="text-xl mb-4">Your one-stop shop for everything in Pakistan</p>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
                  <span className="text-2xl font-bold">✓ Free Delivery</span>
                </div>
                <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
                  <span className="text-2xl font-bold">✓ JazzCash</span>
                </div>
                <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
                  <span className="text-2xl font-bold">✓ Easypaisa</span>
                </div>
                <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
                  <span className="text-2xl font-bold">✓ Cash on Delivery</span>
                </div>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                  <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    {product.stock < 10 && (
                      <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        Low Stock
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-1 line-clamp-1">{product.name}</h3>
                    <p className="text-gray-500 text-sm mb-2 line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-emerald-600">{formatPKR(product.price)}</span>
                      <span className="text-sm text-gray-400">{product.category}</span>
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                      className="mt-3 w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white py-2 rounded-lg font-semibold transition-colors"
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Cart View */}
        {currentView === 'cart' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p className="text-gray-500 text-lg">Your cart is empty</p>
                <button onClick={() => setCurrentView('home')} className="mt-4 bg-emerald-500 text-white px-6 py-2 rounded-lg">
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item.product.id} className="flex items-center gap-4 border-b pb-4">
                      <img src={item.product.image} alt={item.product.name} className="w-20 h-20 object-cover rounded-lg" />
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.product.name}</h3>
                        <p className="text-emerald-600 font-bold">{formatPKR(item.product.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-bold text-lg">{formatPKR(item.product.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-between items-center">
                  <div>
                    <p className="text-gray-500">Total Amount:</p>
                    <p className="text-3xl font-bold text-emerald-600">{formatPKR(cartTotal)}</p>
                  </div>
                  <button
                    onClick={() => user ? setShowPayment(true) : setShowLogin(true)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-lg font-semibold text-lg"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Payment Modal */}
        {showPayment && (
          <PaymentModal
            amount={cartTotal}
            onClose={() => setShowPayment(false)}
            onPayment={processPayment}
          />
        )}

        {/* Top-up Modal */}
        {showTopup && user && (
          <TopupModal
            onClose={() => setShowTopup(false)}
            onTopup={topupWallet}
          />
        )}

        {/* Orders View */}
        {currentView === 'orders' && user && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">My Orders</h2>
            {orders.filter(o => o.userId === user.id).length === 0 ? (
              <p className="text-gray-500 text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {orders.filter(o => o.userId === user.id).map(order => (
                  <div key={order.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold">Order #{order.id}</h3>
                        <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-PK')}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${paymentMethodColors[order.paymentMethod || 'cod']} text-white`}>
                          {order.paymentMethod ? paymentMethodLabels[order.paymentMethod] : 'COD'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {order.products.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span>{item.productName} x {item.quantity}</span>
                          <span>{formatPKR(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-between items-center">
                      <span className="font-bold text-lg">Total: {formatPKR(order.total)}</span>
                      <span className={`text-sm ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                        Payment: {order.paymentStatus?.toUpperCase() || 'PENDING'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Wallet View */}
        {currentView === 'wallet' && user && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl p-8 text-white">
              <h2 className="text-xl mb-2">Your Wallet Balance</h2>
              <p className="text-5xl font-bold">{formatPKR(user.walletBalance || 0)}</p>
              <button
                onClick={() => setShowTopup(true)}
                className="mt-6 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50"
              >
                + Add Money
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-red-500 text-white rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-lg">
                    <span className="text-2xl">📱</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">JazzCash</h3>
                    <p className="text-sm opacity-80">Instant Transfer</p>
                  </div>
                </div>
              </div>
              <div className="bg-green-500 text-white rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-lg">
                    <span className="text-2xl">💚</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Easypaisa</h3>
                    <p className="text-sm opacity-80">Instant Transfer</p>
                  </div>
                </div>
              </div>
              <div className="bg-blue-500 text-white rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-lg">
                    <span className="text-2xl">💳</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">ATM/Debit Card</h3>
                    <p className="text-sm opacity-80">Visa/Mastercard</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold mb-4">Recent Transactions</h3>
              {transactions.filter(t => t.userId === user.id).slice(-5).reverse().map(txn => (
                <div key={txn.id} className="flex items-center justify-between py-3 border-b">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${paymentMethodColors[txn.method]}`}>
                      {txn.method === 'jazzcash' ? '📱' : txn.method === 'easypaisa' ? '💚' : txn.method === 'card' ? '💳' : '💵'}
                    </div>
                    <div>
                      <p className="font-medium">{txn.description}</p>
                      <p className="text-sm text-gray-500">{new Date(txn.createdAt).toLocaleDateString('en-PK')}</p>
                    </div>
                  </div>
                  <span className={`font-bold ${txn.type === 'topup' ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.type === 'topup' ? '+' : '-'}{formatPKR(txn.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transactions View */}
        {currentView === 'transactions' && user && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left">Transaction ID</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Method</th>
                    <th className="px-4 py-3 text-left">Type</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.filter(t => t.userId === user.id).reverse().map(txn => (
                    <tr key={txn.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-sm">{txn.id}</td>
                      <td className="px-4 py-3">{new Date(txn.createdAt).toLocaleDateString('en-PK')}</td>
                      <td className="px-4 py-3">
                        <span className={`${paymentMethodColors[txn.method]} text-white px-2 py-1 rounded text-sm`}>
                          {paymentMethodLabels[txn.method]}
                        </span>
                      </td>
                      <td className="px-4 py-3 capitalize">{txn.type}</td>
                      <td className={`px-4 py-3 font-bold ${txn.type === 'topup' ? 'text-green-600' : 'text-red-600'}`}>
                        {txn.type === 'topup' ? '+' : '-'}{formatPKR(txn.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-sm ${
                          txn.status === 'completed' ? 'bg-green-100 text-green-700' :
                          txn.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {txn.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Admin Panel */}
        {currentView === 'admin' && user?.role === 'admin' && (
          <AdminPanel
            products={products}
            orders={orders}
            transactions={transactions}
            monthlySalesData={monthlySalesData}
            totalSales={totalSales}
            totalOrders={totalOrders}
            totalProducts={totalProducts}
            onAddProduct={(product) => setProducts(prev => [...prev, product])}
            onUpdateProduct={(id, updates) => setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))}
            onDeleteProduct={(id) => setProducts(prev => prev.filter(p => p.id !== id))}
            onUpdateOrderStatus={(id, status) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))}
            categories={categories}
          />
        )}
      </main>

      {/* Login Modal */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLogin={login}
          onSwitchToRegister={() => { setShowLogin(false); setShowRegister(true); }}
        />
      )}

      {/* Register Modal */}
      {showRegister && (
        <RegisterModal
          onClose={() => setShowRegister(false)}
          onRegister={register}
          onSwitchToLogin={() => { setShowRegister(false); setShowLogin(true); }}
        />
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">PakBazaar</h3>
              <p className="text-gray-400">Pakistan's most trusted online shopping platform with secure payment options.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Payment Methods</h4>
              <ul className="space-y-2 text-gray-400">
                <li>📱 JazzCash</li>
                <li>💚 Easypaisa</li>
                <li>💳 ATM/Debit Card</li>
                <li>💵 Cash on Delivery</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Customer Service</h4>
              <ul className="space-y-2 text-gray-400">
                <li>📞 +92-329-7937201</li>
                <li>📧 Alidogar@pakbazaar.pk</li>
                <li>🕐 24/7 Support</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Cities We Deliver</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Karachi, Lahore, Islamabad</li>
                <li>Faisalabad, Rawalpindi</li>
                <li>Multan, Peshawar, Quetta</li>
                <li>& all across Pakistan</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
            <p>© 2025 PakBazaar.pk - All Rights Reserved</p>
            <p>Designed By: Ali Usman</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Payment Modal Component
function PaymentModal({ amount, onClose, onPayment }: { 
  amount: number; 
  onClose: () => void; 
  onPayment: (method: PaymentMethod, details: Transaction['accountDetails']) => boolean 
}) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('jazzcash');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = () => {
    setProcessing(true);
    setTimeout(() => {
      let details: Transaction['accountDetails'] = {};
      
      if (selectedMethod === 'jazzcash' || selectedMethod === 'easypaisa') {
        details = { phoneNumber, accountTitle: 'Customer' };
      } else if (selectedMethod === 'card') {
        details = { cardLast4: cardNumber.slice(-4), accountTitle: cardName };
      }
      
      onPayment(selectedMethod, details);
      setProcessing(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Select Payment Method</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="bg-emerald-50 p-4 rounded-lg mb-6">
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-3xl font-bold text-emerald-600">{formatPKR(amount)}</p>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3 mb-6">
            <button
              onClick={() => setSelectedMethod('jazzcash')}
              className={`w-full p-4 rounded-lg border-2 flex items-center gap-4 transition-all ${selectedMethod === 'jazzcash' ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            >
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white text-xl">📱</div>
              <div className="text-left">
                <h3 className="font-bold">JazzCash</h3>
                <p className="text-sm text-gray-500">Pay with JazzCash wallet</p>
              </div>
              {selectedMethod === 'jazzcash' && <span className="ml-auto text-red-500">✓</span>}
            </button>

            <button
              onClick={() => setSelectedMethod('easypaisa')}
              className={`w-full p-4 rounded-lg border-2 flex items-center gap-4 transition-all ${selectedMethod === 'easypaisa' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}
            >
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-xl">💚</div>
              <div className="text-left">
                <h3 className="font-bold">Easypaisa</h3>
                <p className="text-sm text-gray-500">Pay with Easypaisa wallet</p>
              </div>
              {selectedMethod === 'easypaisa' && <span className="ml-auto text-green-500">✓</span>}
            </button>

            <button
              onClick={() => setSelectedMethod('card')}
              className={`w-full p-4 rounded-lg border-2 flex items-center gap-4 transition-all ${selectedMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            >
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xl">💳</div>
              <div className="text-left">
                <h3 className="font-bold">ATM/Debit Card</h3>
                <p className="text-sm text-gray-500">Visa, Mastercard, UnionPay</p>
              </div>
              {selectedMethod === 'card' && <span className="ml-auto text-blue-500">✓</span>}
            </button>

            <button
              onClick={() => setSelectedMethod('cod')}
              className={`w-full p-4 rounded-lg border-2 flex items-center gap-4 transition-all ${selectedMethod === 'cod' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'}`}
            >
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center text-white text-xl">💵</div>
              <div className="text-left">
                <h3 className="font-bold">Cash on Delivery</h3>
                <p className="text-sm text-gray-500">Pay when you receive</p>
              </div>
              {selectedMethod === 'cod' && <span className="ml-auto text-yellow-500">✓</span>}
            </button>
          </div>

          {/* Payment Details */}
          {(selectedMethod === 'jazzcash' || selectedMethod === 'easypaisa') && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                {selectedMethod === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Number
              </label>
              <input
                type="tel"
                placeholder="03XX-XXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
              <p className="text-sm text-gray-500 mt-2">
                You will receive a confirmation SMS on this number
              </p>
            </div>
          )}

          {selectedMethod === 'card' && (
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Expiry</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">CVC</label>
                  <input
                    type="text"
                    placeholder="123"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="AHMED KHAN"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          {selectedMethod === 'cod' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Pay in cash when your order is delivered. 
                Additional Rs. 100 COD charges may apply.
              </p>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={processing || ((selectedMethod === 'jazzcash' || selectedMethod === 'easypaisa') && phoneNumber.length < 11) || (selectedMethod === 'card' && (!cardNumber || !cardExpiry || !cardCvc || !cardName))}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white py-4 rounded-lg font-bold text-lg transition-colors"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              `Pay ${formatPKR(amount)}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Top-up Modal Component
function TopupModal({ onClose, onTopup }: { 
  onClose: () => void; 
  onTopup: (amount: number, method: PaymentMethod, details: Transaction['accountDetails']) => void 
}) {
  const [amount, setAmount] = useState<number>(1000);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('easypaisa');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const predefinedAmounts = [500, 1000, 2000, 5000, 10000, 25000,50000];

  const handleSubmit = () => {
    setProcessing(true);
    setTimeout(() => {
      onTopup(amount, selectedMethod, { phoneNumber, accountTitle: 'Customer' });
      setProcessing(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Add Money to Wallet</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Amount Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Select Amount</label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {predefinedAmounts.map(amt => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt)}
                  className={`py-2 rounded-lg font-semibold transition-all ${amount === amt ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                >
                  Rs. {amt.toLocaleString()}
                </button>
              ))}
            </div>
            <input
              type="number"
              placeholder="Or enter custom amount"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3 mb-6">
            <button
              onClick={() => setSelectedMethod('easypaisa')}
              className={`w-full p-3 rounded-lg border-2 flex items-center gap-3 ${selectedMethod === 'easypaisa' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}
            >
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white">💚</div>
              <span className="font-semibold">Easypaisa</span>
              {selectedMethod === 'easypaisa' && <span className="ml-auto text-green-500">✓</span>}
            </button>

            <button
              onClick={() => setSelectedMethod('jazzcash')}
              className={`w-full p-3 rounded-lg border-2 flex items-center gap-3 ${selectedMethod === 'jazzcash' ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            >
              <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center text-white">📱</div>
              <span className="font-semibold">JazzCash</span>
              {selectedMethod === 'jazzcash' && <span className="ml-auto text-red-500">✓</span>}
            </button>
          </div>

          {/* Phone Number */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              {selectedMethod === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Number
            </label>
            <input
              type="tel"
              placeholder="03XX-XXXXXXX"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={processing || !amount || phoneNumber.length < 11}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white py-4 rounded-lg font-bold text-lg"
          >
            {processing ? 'Processing...' : `Add Rs. ${amount.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
}

// Login Modal
function LoginModal({ onClose, onLogin, onSwitchToRegister }: {
  onClose: () => void;
  onLogin: (email: string, password: string) => boolean;
  onSwitchToRegister: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onLogin(email, password)) {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Login to PakBazaar</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-semibold">
              Login
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-gray-500">
              Don't have an account?{' '}
              <button onClick={onSwitchToRegister} className="text-emerald-600 font-semibold hover:underline">
                Register
              </button>
            </p>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2"><strong>Demo Accounts:</strong></p>
            <p className="text-xs text-gray-500">Admin: admin@pakbazaar.pk / admin123</p>
            <p className="text-xs text-gray-500">Customer: customer@gmail.com / customer123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Register Modal
function RegisterModal({ onClose, onRegister, onSwitchToLogin }: {
  onClose: () => void;
  onRegister: (name: string, email: string, password: string, phone: string, address: string) => boolean;
  onSwitchToLogin: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRegister(name, email, password, phone, address)) {
      setError('Email already registered');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Create Account</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone (03XX-XXXXXXX)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Delivery Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                rows={2}
                required
              />
            </div>
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-semibold">
              Create Account
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-gray-500">
              Already have an account?{' '}
              <button onClick={onSwitchToLogin} className="text-emerald-600 font-semibold hover:underline">
                Login
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Admin Panel Component
function AdminPanel({ 
  products, 
  orders, 
  transactions,
  monthlySalesData,
  totalSales,
  totalOrders,
  totalProducts,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  categories 
}: {
  products: Product[];
  orders: Order[];
  transactions: Transaction[];
  monthlySalesData: SalesData[];
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: Order['status']) => void;
  categories: string[];
}) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'transactions' | 'sales'>('dashboard');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    stock: 0
  });

  const handleAddProduct = () => {
    onAddProduct({
      ...newProduct,
      id: generateId(),
      createdAt: new Date()
    });
    setNewProduct({
      name: '',
      description: '',
      price: 0,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      stock: 0
    });
    setShowAddProduct(false);
  };

  const totalRevenue = transactions.filter(t => t.type === 'payment' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const jazzcashSales = transactions.filter(t => t.method === 'jazzcash' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const easypaisaSales = transactions.filter(t => t.method === 'easypaisa' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const cardSales = transactions.filter(t => t.method === 'card' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-6 text-white">
        <h2 className="text-3xl font-bold mb-2">Admin Dashboard</h2>
        <p className="text-emerald-100">Manage your store, orders, and transactions</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="flex border-b">
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'products', label: 'Products' },
            { id: 'orders', label: 'Orders' },
            { id: 'transactions', label: 'Transactions' },
            { id: 'sales', label: 'Sales Report' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 px-4 py-3 font-semibold transition-colors ${
                activeTab === tab.id 
                  ? 'bg-emerald-500 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-emerald-50 rounded-xl p-4">
                  <p className="text-sm text-emerald-600">Total Sales</p>
                  <p className="text-2xl font-bold text-emerald-700">{formatPKR(totalSales)}</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-sm text-blue-600">Total Orders</p>
                  <p className="text-2xl font-bold text-blue-700">{totalOrders}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4">
                  <p className="text-sm text-purple-600">Total Products</p>
                  <p className="text-2xl font-bold text-purple-700">{totalProducts}</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4">
                  <p className="text-sm text-yellow-600">Revenue</p>
                  <p className="text-2xl font-bold text-yellow-700">{formatPKR(totalRevenue)}</p>
                </div>
              </div>

              {/* Payment Method Breakdown */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-bold mb-4">Payment Methods Revenue</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white text-xl">📱</div>
                    <div>
                      <p className="text-sm text-gray-500">JazzCash</p>
                      <p className="text-xl font-bold">{formatPKR(jazzcashSales)}</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-xl">💚</div>
                    <div>
                      <p className="text-sm text-gray-500">Easypaisa</p>
                      <p className="text-xl font-bold">{formatPKR(easypaisaSales)}</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xl">💳</div>
                    <div>
                      <p className="text-sm text-gray-500">ATM/Card</p>
                      <p className="text-xl font-bold">{formatPKR(cardSales)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div>
                <h3 className="text-lg font-bold mb-4">Recent Orders</h3>
                <div className="space-y-2">
                  {orders.slice(-5).reverse().map(order => (
                    <div key={order.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div>
                        <span className="font-semibold">#{order.id}</span>
                        <span className="text-gray-500 ml-2">{order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs text-white ${paymentMethodColors[order.paymentMethod || 'cod']}`}>
                          {order.paymentMethod ? paymentMethodLabels[order.paymentMethod] : 'COD'}
                        </span>
                        <span className="font-bold">{formatPKR(order.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Products ({products.length})</h3>
                <button
                  onClick={() => setShowAddProduct(true)}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg"
                >
                  + Add Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Image</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Category</th>
                      <th className="px-4 py-3 text-left">Price</th>
                      <th className="px-4 py-3 text-left">Stock</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        </td>
                        <td className="px-4 py-3 font-medium">{product.name}</td>
                        <td className="px-4 py-3">{product.category}</td>
                        <td className="px-4 py-3 font-bold text-emerald-600">{formatPKR(product.price)}</td>
                        <td className="px-4 py-3">
                          <span className={`${product.stock < 10 ? 'text-red-600' : 'text-green-600'}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="bg-blue-100 text-blue-600 px-3 py-1 rounded hover:bg-blue-200"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => onDeleteProduct(product.id)}
                              className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div>
              <h3 className="text-xl font-bold mb-6">Orders ({orders.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Order ID</th>
                      <th className="px-4 py-3 text-left">Customer</th>
                      <th className="px-4 py-3 text-left">Payment</th>
                      <th className="px-4 py-3 text-left">Total</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono">#{order.id}</td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-sm text-gray-500">{order.customerPhone}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`${paymentMethodColors[order.paymentMethod || 'cod']} text-white px-2 py-1 rounded text-xs`}>
                            {order.paymentMethod ? paymentMethodLabels[order.paymentMethod] : 'COD'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold">{formatPKR(order.total)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                            className={`px-3 py-1 rounded border ${
                              order.status === 'delivered' ? 'bg-green-50 text-green-700' :
                              order.status === 'shipped' ? 'bg-blue-50 text-blue-700' :
                              order.status === 'processing' ? 'bg-yellow-50 text-yellow-700' :
                              order.status === 'cancelled' ? 'bg-red-50 text-red-700' :
                              'bg-gray-50 text-gray-700'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button className="text-emerald-600 hover:underline text-sm">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div>
              <h3 className="text-xl font-bold mb-6">All Transactions ({transactions.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">ID</th>
                      <th className="px-4 py-3 text-left">Date</th>
                      <th className="px-4 py-3 text-left">Method</th>
                      <th className="px-4 py-3 text-left">Type</th>
                      <th className="px-4 py-3 text-left">Amount</th>
                      <th className="px-4 py-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.slice().reverse().map(txn => (
                      <tr key={txn.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-sm">{txn.id}</td>
                        <td className="px-4 py-3">{new Date(txn.createdAt).toLocaleDateString('en-PK')}</td>
                        <td className="px-4 py-3">
                          <span className={`${paymentMethodColors[txn.method]} text-white px-2 py-1 rounded text-xs`}>
                            {paymentMethodLabels[txn.method]}
                          </span>
                        </td>
                        <td className="px-4 py-3 capitalize">{txn.type}</td>
                        <td className={`px-4 py-3 font-bold ${txn.type === 'topup' ? 'text-green-600' : 'text-red-600'}`}>
                          {txn.type === 'topup' ? '+' : '-'}{formatPKR(txn.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs ${
                            txn.status === 'completed' ? 'bg-green-100 text-green-700' :
                            txn.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {txn.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sales Report Tab */}
          {activeTab === 'sales' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Monthly Sales Report</h3>
              
              {/* Chart */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-end gap-2 h-64">
                  {monthlySalesData.map((data, idx) => {
                    const maxSales = Math.max(...monthlySalesData.map(d => d.sales));
                    const height = (data.sales / maxSales) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center">
                        <div 
                          className="w-full bg-emerald-500 rounded-t-lg transition-all hover:bg-emerald-600"
                          style={{ height: `${height}%` }}
                        >
                          <div className="text-white text-xs text-center p-1 font-bold">
                            {(data.sales / 1000000).toFixed(1)}M
                          </div>
                        </div>
                        <p className="text-xs mt-2 text-gray-600">{data.month}</p>
                        <p className="text-xs text-gray-400">{data.orders} orders</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-emerald-50 rounded-xl p-6">
                  <h4 className="font-semibold text-emerald-700">Highest Sales</h4>
                  <p className="text-2xl font-bold text-emerald-600">
                    {formatPKR(Math.max(...monthlySalesData.map(d => d.sales)))}
                  </p>
                  <p className="text-sm text-emerald-500">
                    {monthlySalesData.find(d => d.sales === Math.max(...monthlySalesData.map(x => x.sales)))?.month}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-6">
                  <h4 className="font-semibold text-blue-700">Average Sales</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatPKR(monthlySalesData.reduce((sum, d) => sum + d.sales, 0) / monthlySalesData.length)}
                  </p>
                  <p className="text-sm text-blue-500">Per Month</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-6">
                  <h4 className="font-semibold text-purple-700">Total Orders</h4>
                  <p className="text-2xl font-bold text-purple-600">
                    {monthlySalesData.reduce((sum, d) => sum + d.orders, 0)}
                  </p>
                  <p className="text-sm text-purple-500">Last 7 Months</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Add New Product</h3>
                <button onClick={() => setShowAddProduct(false)} className="text-gray-500">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Product Name</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Price (PKR)</label>
                    <input
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Stock</label>
                    <input
                      type="number"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Image URL</label>
                  <input
                    type="text"
                    value={newProduct.image}
                    onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <button
                  onClick={handleAddProduct}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-semibold"
                >
                  Add Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Edit Product</h3>
                <button onClick={() => setEditingProduct(null)} className="text-gray-500">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Product Name</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => {
                    onUpdateProduct(editingProduct.id, editingProduct);
                    setEditingProduct(null);
                  }}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
