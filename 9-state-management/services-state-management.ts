/**
 * Service-Based State Management Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Service-based state management
 * - BehaviorSubject and Observable patterns
 * - State synchronization across components
 * - Reactive programming with services
 * - Memory management and cleanup
 * - Real-world state management patterns
 */

// ============================================================================
// MOCK RXJS TYPES (for demonstration without actual RxJS dependency)
// ============================================================================

interface Observer<T> {
  next?(value: T): void;
  error?(error: any): void;
  complete?(): void;
}

interface Subscription {
  unsubscribe(): void;
}

interface Observable<T> {
  subscribe(observer: Observer<T> | ((value: T) => void)): Subscription;
  pipe(...operators: any[]): Observable<any>;
}

interface Subject<T> extends Observable<T> {
  next(value: T): void;
  error(error: any): void;
  complete(): void;
}

interface BehaviorSubject<T> extends Subject<T> {
  getValue(): T;
}

// Mock implementations
class MockObservable<T> implements Observable<T> {
  constructor(private subscribeFn: (observer: Observer<T>) => void) {}

  subscribe(observer: Observer<T> | ((value: T) => void)): Subscription {
    const obs = typeof observer === 'function' ? { next: observer } : observer;
    this.subscribeFn(obs);
    return { unsubscribe: () => {} };
  }

  pipe(...operators: any[]): Observable<any> {
    return this;
  }
}

class MockBehaviorSubject<T> implements BehaviorSubject<T> {
  private observers: Observer<T>[] = [];

  constructor(private currentValue: T) {}

  getValue(): T {
    return this.currentValue;
  }

  next(value: T): void {
    this.currentValue = value;
    this.observers.forEach(observer => observer.next?.(value));
  }

  error(error: any): void {
    this.observers.forEach(observer => observer.error?.(error));
  }

  complete(): void {
    this.observers.forEach(observer => observer.complete?.());
    this.observers = [];
  }

  subscribe(observer: Observer<T> | ((value: T) => void)): Subscription {
    const obs = typeof observer === 'function' ? { next: observer } : observer;
    this.observers.push(obs);
    
    // Emit current value immediately
    obs.next?.(this.currentValue);
    
    return {
      unsubscribe: () => {
        const index = this.observers.indexOf(obs);
        if (index > -1) {
          this.observers.splice(index, 1);
        }
      }
    };
  }

  pipe(...operators: any[]): Observable<any> {
    return this;
  }
}

// Mock operators
const map = <T, R>(fn: (value: T) => R) => (source: Observable<T>): Observable<R> => 
  new MockObservable<R>(observer => {
    source.subscribe({
      next: value => observer.next?.(fn(value)),
      error: error => observer.error?.(error),
      complete: () => observer.complete?.()
    });
  });

const filter = <T>(predicate: (value: T) => boolean) => (source: Observable<T>): Observable<T> =>
  new MockObservable<T>(observer => {
    source.subscribe({
      next: value => predicate(value) && observer.next?.(value),
      error: error => observer.error?.(error),
      complete: () => observer.complete?.()
    });
  });

const distinctUntilChanged = <T>() => (source: Observable<T>): Observable<T> => {
  let lastValue: T;
  let hasValue = false;
  
  return new MockObservable<T>(observer => {
    source.subscribe({
      next: value => {
        if (!hasValue || value !== lastValue) {
          lastValue = value;
          hasValue = true;
          observer.next?.(value);
        }
      },
      error: error => observer.error?.(error),
      complete: () => observer.complete?.()
    });
  });
};

const combineLatest = <T, R>(observables: Observable<T>[], combiner: (...values: T[]) => R): Observable<R> =>
  new MockObservable<R>(observer => {
    const values: T[] = [];
    let completedCount = 0;
    
    observables.forEach((obs, index) => {
      obs.subscribe({
        next: value => {
          values[index] = value;
          if (values.length === observables.length) {
            observer.next?.(combiner(...values));
          }
        },
        error: error => observer.error?.(error),
        complete: () => {
          completedCount++;
          if (completedCount === observables.length) {
            observer.complete?.();
          }
        }
      });
    });
  });

// ============================================================================
// STATE INTERFACES
// ============================================================================

/**
 * User State Interfaces
 */
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  avatar?: string;
  createdAt: Date;
  lastLoginAt?: Date;
}

interface UserState {
  users: User[];
  selectedUser: User | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  filters: UserFilters;
}

interface UserFilters {
  role?: string;
  isActive?: boolean;
  searchTerm?: string;
}

/**
 * Product State Interfaces
 */
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl?: string;
  rating: number;
  reviewCount: number;
}

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  categories: string[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  sortBy: 'name' | 'price' | 'rating';
  sortOrder: 'asc' | 'desc';
  filters: ProductFilters;
}

interface ProductFilters {
  category?: string;
  priceRange?: { min: number; max: number };
  inStock?: boolean;
  minRating?: number;
}

/**
 * Shopping Cart Interfaces
 */
interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  addedAt: Date;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  discountCode?: string;
  discountAmount: number;
  shippingCost: number;
  tax: number;
}

/**
 * Application Settings Interfaces
 */
interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  currency: string;
  timezone: string;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
}

interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  marketing: boolean;
}

interface PrivacySettings {
  profileVisible: boolean;
  showEmail: boolean;
  showPhone: boolean;
  allowTracking: boolean;
}

/**
 * UI State Interfaces
 */
interface UIState {
  sidebarOpen: boolean;
  loading: boolean;
  notifications: Notification[];
  modals: Modal[];
  breadcrumbs: Breadcrumb[];
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  autoClose?: boolean;
  duration?: number;
}

interface Modal {
  id: string;
  type: string;
  data?: any;
  isOpen: boolean;
}

interface Breadcrumb {
  label: string;
  url?: string;
  isActive: boolean;
}

// ============================================================================
// BASE STATE SERVICE
// ============================================================================

/**
 * Base State Service
 * Provides common state management functionality
 */
abstract class BaseStateService<T> {
  protected state$: BehaviorSubject<T>;
  protected loading$ = new MockBehaviorSubject<boolean>(false);
  protected error$ = new MockBehaviorSubject<string | null>(null);

  constructor(initialState: T) {
    this.state$ = new MockBehaviorSubject<T>(initialState);
  }

  /**
   * Get current state value
   */
  getCurrentState(): T {
    return this.state$.getValue();
  }

  /**
   * Get state as observable
   */
  getState(): Observable<T> {
    return this.state$;
  }

  /**
   * Get loading state
   */
  getLoading(): Observable<boolean> {
    return this.loading$;
  }

  /**
   * Get error state
   */
  getError(): Observable<string | null> {
    return this.error$;
  }

  /**
   * Update state
   */
  protected setState(newState: Partial<T>): void {
    const currentState = this.getCurrentState();
    const updatedState = { ...currentState, ...newState };
    this.state$.next(updatedState);
  }

  /**
   * Set loading state
   */
  protected setLoading(loading: boolean): void {
    this.loading$.next(loading);
  }

  /**
   * Set error state
   */
  protected setError(error: string | null): void {
    this.error$.next(error);
  }

  /**
   * Reset state to initial values
   */
  abstract reset(): void;

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.state$.complete();
    this.loading$.complete();
    this.error$.complete();
  }
}

// ============================================================================
// USER STATE SERVICE
// ============================================================================

/**
 * User State Service
 * Manages user-related state
 */
class UserStateService extends BaseStateService<UserState> {
  private initialState: UserState = {
    users: [],
    selectedUser: null,
    loading: false,
    error: null,
    searchQuery: '',
    filters: {}
  };

  constructor() {
    super({
      users: [],
      selectedUser: null,
      loading: false,
      error: null,
      searchQuery: '',
      filters: {}
    });
  }

  // ============================================================================
  // SELECTORS
  // ============================================================================

  /**
   * Get all users
   */
  getUsers(): Observable<User[]> {
    return this.state$.pipe(
      map((state: UserState) => state.users)
    );
  }

  /**
   * Get selected user
   */
  getSelectedUser(): Observable<User | null> {
    return this.state$.pipe(
      map((state: UserState) => state.selectedUser)
    );
  }

  /**
   * Get search query
   */
  getSearchQuery(): Observable<string> {
    return this.state$.pipe(
      map((state: UserState) => state.searchQuery)
    );
  }

  /**
   * Get filters
   */
  getFilters(): Observable<UserFilters> {
    return this.state$.pipe(
      map((state: UserState) => state.filters)
    );
  }

  /**
   * Get filtered users
   */
  getFilteredUsers(): Observable<User[]> {
    return this.state$.pipe(
      map((state: UserState) => {
        let users = state.users;

        // Apply search filter
        if (state.searchQuery) {
          const query = state.searchQuery.toLowerCase();
          users = users.filter(user =>
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query)
          );
        }

        // Apply role filter
        if (state.filters.role) {
          users = users.filter(user => user.role === state.filters.role);
        }

        // Apply active status filter
        if (state.filters.isActive !== undefined) {
          users = users.filter(user => user.isActive === state.filters.isActive);
        }

        return users;
      })
    );
  }

  /**
   * Get user by ID
   */
  getUserById(id: string): Observable<User | undefined> {
    return this.getUsers().pipe(
      map((users: User[]) => users.find(user => user.id === id))
    );
  }

  /**
   * Get users by role
   */
  getUsersByRole(role: string): Observable<User[]> {
    return this.getUsers().pipe(
      map((users: User[]) => users.filter(user => user.role === role))
    );
  }

  /**
   * Get active users
   */
  getActiveUsers(): Observable<User[]> {
    return this.getUsers().pipe(
      map((users: User[]) => users.filter(user => user.isActive))
    );
  }

  // ============================================================================
  // ACTIONS
  // ============================================================================

  /**
   * Load users
   */
  async loadUsers(): Promise<void> {
    try {
      this.setLoading(true);
      this.setError(null);

      // Simulate API call
      const users = await this.mockUserService.getUsers();
      
      this.setState({ users });
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to load users');
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Create user
   */
  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    try {
      this.setLoading(true);
      this.setError(null);

      const user = await this.mockUserService.createUser(userData);
      
      const currentState = this.getCurrentState();
      this.setState({
        users: [...currentState.users, user]
      });

      return user;
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to create user');
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Update user
   */
  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    try {
      this.setLoading(true);
      this.setError(null);

      const updatedUser = await this.mockUserService.updateUser(id, updates);
      
      const currentState = this.getCurrentState();
      const users = currentState.users.map(user =>
        user.id === id ? updatedUser : user
      );

      this.setState({
        users,
        selectedUser: currentState.selectedUser?.id === id ? updatedUser : currentState.selectedUser
      });

      return updatedUser;
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to update user');
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    try {
      this.setLoading(true);
      this.setError(null);

      await this.mockUserService.deleteUser(id);
      
      const currentState = this.getCurrentState();
      const users = currentState.users.filter(user => user.id !== id);

      this.setState({
        users,
        selectedUser: currentState.selectedUser?.id === id ? null : currentState.selectedUser
      });
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to delete user');
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Select user
   */
  selectUser(user: User | null): void {
    this.setState({ selectedUser: user });
  }

  /**
   * Set search query
   */
  setSearchQuery(query: string): void {
    this.setState({ searchQuery: query });
  }

  /**
   * Set filters
   */
  setFilters(filters: UserFilters): void {
    this.setState({ filters });
  }

  /**
   * Clear filters
   */
  clearFilters(): void {
    this.setState({ 
      filters: {},
      searchQuery: ''
    });
  }

  /**
   * Reset state
   */
  reset(): void {
    this.setState(this.initialState);
  }

  // ============================================================================
  // MOCK SERVICE
  // ============================================================================

  private mockUserService = {
    getUsers: async (): Promise<User[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'admin' as const,
          isActive: true,
          createdAt: new Date('2023-01-01'),
          lastLoginAt: new Date()
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          role: 'user' as const,
          isActive: true,
          createdAt: new Date('2023-01-15'),
          lastLoginAt: new Date()
        },
        {
          id: '3',
          name: 'Bob Johnson',
          email: 'bob@example.com',
          role: 'moderator' as const,
          isActive: false,
          createdAt: new Date('2023-02-01')
        }
      ];
    },

    createUser: async (userData: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
        ...userData
      };
    },

    updateUser: async (id: string, updates: Partial<User>): Promise<User> => {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // In a real app, this would make an API call
      return {
        id,
        name: 'Updated User',
        email: 'updated@example.com',
        role: 'user' as const,
        isActive: true,
        createdAt: new Date(),
        ...updates
      };
    },

    deleteUser: async (id: string): Promise<void> => {
      await new Promise(resolve => setTimeout(resolve, 500));
      // API call would happen here
    }
  };
}

// ============================================================================
// PRODUCT STATE SERVICE
// ============================================================================

/**
 * Product State Service
 * Manages product-related state
 */
class ProductStateService extends BaseStateService<ProductState> {
  private initialState: ProductState = {
    products: [],
    selectedProduct: null,
    categories: [],
    loading: false,
    error: null,
    searchQuery: '',
    sortBy: 'name',
    sortOrder: 'asc',
    filters: {}
  };

  constructor() {
    super({
      products: [],
      selectedProduct: null,
      categories: [],
      loading: false,
      error: null,
      searchQuery: '',
      sortBy: 'name',
      sortOrder: 'asc',
      filters: {}
    });
  }

  // ============================================================================
  // SELECTORS
  // ============================================================================

  getProducts(): Observable<Product[]> {
    return this.state$.pipe(map((state: ProductState) => state.products));
  }

  getSelectedProduct(): Observable<Product | null> {
    return this.state$.pipe(map((state: ProductState) => state.selectedProduct));
  }

  getCategories(): Observable<string[]> {
    return this.state$.pipe(map((state: ProductState) => state.categories));
  }

  getFilteredAndSortedProducts(): Observable<Product[]> {
    return this.state$.pipe(
      map((state: ProductState) => {
        let products = [...state.products];

        // Apply search filter
        if (state.searchQuery) {
          const query = state.searchQuery.toLowerCase();
          products = products.filter(product =>
            product.name.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query)
          );
        }

        // Apply category filter
        if (state.filters.category) {
          products = products.filter(product => product.category === state.filters.category);
        }

        // Apply stock filter
        if (state.filters.inStock !== undefined) {
          products = products.filter(product => product.inStock === state.filters.inStock);
        }

        // Apply price range filter
        if (state.filters.priceRange) {
          products = products.filter(product =>
            product.price >= state.filters.priceRange!.min &&
            product.price <= state.filters.priceRange!.max
          );
        }

        // Apply rating filter
        if (state.filters.minRating) {
          products = products.filter(product => product.rating >= state.filters.minRating!);
        }

        // Apply sorting
        products.sort((a, b) => {
          let aValue: any, bValue: any;

          switch (state.sortBy) {
            case 'name':
              aValue = a.name.toLowerCase();
              bValue = b.name.toLowerCase();
              break;
            case 'price':
              aValue = a.price;
              bValue = b.price;
              break;
            case 'rating':
              aValue = a.rating;
              bValue = b.rating;
              break;
            default:
              return 0;
          }

          if (aValue < bValue) return state.sortOrder === 'asc' ? -1 : 1;
          if (aValue > bValue) return state.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });

        return products;
      })
    );
  }

  // ============================================================================
  // ACTIONS
  // ============================================================================

  async loadProducts(): Promise<void> {
    try {
      this.setLoading(true);
      this.setError(null);

      const products = await this.mockProductService.getProducts();
      const categories = [...new Set(products.map(p => p.category))];
      
      this.setState({ products, categories });
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to load products');
    } finally {
      this.setLoading(false);
    }
  }

  selectProduct(product: Product | null): void {
    this.setState({ selectedProduct: product });
  }

  setSearchQuery(query: string): void {
    this.setState({ searchQuery: query });
  }

  setSorting(sortBy: 'name' | 'price' | 'rating', sortOrder: 'asc' | 'desc'): void {
    this.setState({ sortBy, sortOrder });
  }

  setFilters(filters: ProductFilters): void {
    this.setState({ filters });
  }

  reset(): void {
    this.setState(this.initialState);
  }

  private mockProductService = {
    getProducts: async (): Promise<Product[]> => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return [
        {
          id: '1',
          name: 'Laptop Pro',
          description: 'High-performance laptop',
          price: 1299.99,
          category: 'Electronics',
          inStock: true,
          rating: 4.5,
          reviewCount: 128
        },
        {
          id: '2',
          name: 'Wireless Headphones',
          description: 'Premium noise-canceling headphones',
          price: 299.99,
          category: 'Electronics',
          inStock: true,
          rating: 4.8,
          reviewCount: 256
        },
        {
          id: '3',
          name: 'Coffee Maker',
          description: 'Automatic drip coffee maker',
          price: 89.99,
          category: 'Home & Kitchen',
          inStock: false,
          rating: 4.2,
          reviewCount: 64
        }
      ];
    }
  };
}

// ============================================================================
// CART STATE SERVICE
// ============================================================================

/**
 * Cart State Service
 * Manages shopping cart state
 */
class CartStateService extends BaseStateService<CartState> {
  private initialState: CartState = {
    items: [],
    total: 0,
    itemCount: 0,
    discountAmount: 0,
    shippingCost: 0,
    tax: 0
  };

  constructor(private productService: ProductStateService) {
    super({
      items: [],
      total: 0,
      itemCount: 0,
      discountAmount: 0,
      shippingCost: 0,
      tax: 0
    });
  }

  // ============================================================================
  // SELECTORS
  // ============================================================================

  getItems(): Observable<CartItem[]> {
    return this.state$.pipe(map((state: CartState) => state.items));
  }

  getTotal(): Observable<number> {
    return this.state$.pipe(map((state: CartState) => state.total));
  }

  getItemCount(): Observable<number> {
    return this.state$.pipe(map((state: CartState) => state.itemCount));
  }

  getSubtotal(): Observable<number> {
    return this.state$.pipe(
      map((state: CartState) => state.total - state.tax - state.shippingCost + state.discountAmount)
    );
  }

  getItemByProductId(productId: string): Observable<CartItem | undefined> {
    return this.getItems().pipe(
      map((items: CartItem[]) => items.find(item => item.productId === productId))
    );
  }

  isEmpty(): Observable<boolean> {
    return this.getItemCount().pipe(map((count: number) => count === 0));
  }

  getCartSummary(): Observable<{ totalItems: number; totalPrice: number; hasItems: boolean }> {
    return this.getItems().pipe(
      map((items: CartItem[]) => ({
        totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0),
        hasItems: items.length > 0
      }))
    );
  }

  // ============================================================================
  // ACTIONS
  // ============================================================================

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    try {
      // Get product details
      const product = await this.getProductById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const currentState = this.getCurrentState();
      const existingItem = currentState.items.find(item => item.productId === productId);

      let newItems: CartItem[];

      if (existingItem) {
        // Update existing item
        newItems = currentState.items.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        const newItem: CartItem = {
          productId,
          product,
          quantity,
          addedAt: new Date()
        };
        newItems = [...currentState.items, newItem];
      }

      this.updateCartTotals(newItems);
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Failed to add item to cart');
    }
  }

  removeFromCart(productId: string): void {
    const currentState = this.getCurrentState();
    const newItems = currentState.items.filter(item => item.productId !== productId);
    this.updateCartTotals(newItems);
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentState = this.getCurrentState();
    const newItems = currentState.items.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    );

    this.updateCartTotals(newItems);
  }

  clearCart(): void {
    this.setState({
      items: [],
      total: 0,
      itemCount: 0,
      discountAmount: 0
    });
  }

  async applyDiscountCode(code: string): Promise<void> {
    try {
      this.setLoading(true);
      
      const discount = await this.mockDiscountService.validateDiscount(code);
      
      this.setState({
        discountCode: code,
        discountAmount: discount.amount
      });

      this.recalculateTotal();
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Invalid discount code');
    } finally {
      this.setLoading(false);
    }
  }

  reset(): void {
    this.setState(this.initialState);
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  private async getProductById(productId: string): Promise<Product | null> {
    return new Promise((resolve) => {
      this.productService.getProducts().subscribe(products => {
        const product = products.find(p => p.id === productId);
        resolve(product || null);
      });
    });
  }

  private updateCartTotals(items: CartItem[]): void {
    const itemCount = items.reduce((count, item) => count + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    
    const currentState = this.getCurrentState();
    const tax = subtotal * 0.08; // 8% tax
    const shippingCost = subtotal > 50 ? 0 : 9.99; // Free shipping over $50
    const total = subtotal + tax + shippingCost - currentState.discountAmount;

    this.setState({
      items,
      itemCount,
      total,
      tax,
      shippingCost
    });
  }

  private recalculateTotal(): void {
    const currentState = this.getCurrentState();
    this.updateCartTotals(currentState.items);
  }

  private mockDiscountService = {
    validateDiscount: async (code: string): Promise<{ amount: number }> => {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const discounts: Record<string, number> = {
        'SAVE10': 10,
        'WELCOME20': 20,
        'STUDENT15': 15
      };

      if (discounts[code]) {
        return { amount: discounts[code] };
      }

      throw new Error('Invalid discount code');
    }
  };
}

// ============================================================================
// APPLICATION SETTINGS SERVICE
// ============================================================================

/**
 * Application Settings Service
 * Manages application-wide settings
 */
class AppSettingsService extends BaseStateService<AppSettings> {
  private readonly STORAGE_KEY = 'app_settings';

  private initialState: AppSettings = {
    theme: 'light',
    language: 'en',
    currency: 'USD',
    timezone: 'UTC',
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: false
    },
    privacy: {
      profileVisible: true,
      showEmail: false,
      showPhone: false,
      allowTracking: false
    }
  };

  constructor() {
    super({
      theme: 'light',
      language: 'en',
      currency: 'USD',
      timezone: 'UTC',
      notifications: {
        email: true,
        push: true,
        sms: false,
        marketing: false
      },
      privacy: {
        profileVisible: true,
        showEmail: false,
        showPhone: false,
        allowTracking: false
      }
    });

    this.loadFromStorage();
  }

  // ============================================================================
  // SELECTORS
  // ============================================================================

  getTheme(): Observable<string> {
    return this.state$.pipe(map((state: AppSettings) => state.theme));
  }

  getLanguage(): Observable<string> {
    return this.state$.pipe(map((state: AppSettings) => state.language));
  }

  getCurrency(): Observable<string> {
    return this.state$.pipe(map((state: AppSettings) => state.currency));
  }

  getNotificationSettings(): Observable<NotificationSettings> {
    return this.state$.pipe(map((state: AppSettings) => state.notifications));
  }

  getPrivacySettings(): Observable<PrivacySettings> {
    return this.state$.pipe(map((state: AppSettings) => state.privacy));
  }

  // ============================================================================
  // ACTIONS
  // ============================================================================

  setTheme(theme: 'light' | 'dark' | 'auto'): void {
    this.setState({ theme });
    this.saveToStorage();
  }

  setLanguage(language: string): void {
    this.setState({ language });
    this.saveToStorage();
  }

  setCurrency(currency: string): void {
    this.setState({ currency });
    this.saveToStorage();
  }

  setTimezone(timezone: string): void {
    this.setState({ timezone });
    this.saveToStorage();
  }

  updateNotificationSettings(notifications: Partial<NotificationSettings>): void {
    const currentState = this.getCurrentState();
    this.setState({
      notifications: { ...currentState.notifications, ...notifications }
    });
    this.saveToStorage();
  }

  updatePrivacySettings(privacy: Partial<PrivacySettings>): void {
    const currentState = this.getCurrentState();
    this.setState({
      privacy: { ...currentState.privacy, ...privacy }
    });
    this.saveToStorage();
  }

  reset(): void {
    this.setState(this.initialState);
    this.saveToStorage();
  }

  // ============================================================================
  // PERSISTENCE
  // ============================================================================

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const settings = JSON.parse(stored);
        this.setState(settings);
      }
    } catch (error) {
      console.warn('Failed to load settings from storage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      const settings = this.getCurrentState();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to save settings to storage:', error);
    }
  }
}

// ============================================================================
// UI STATE SERVICE
// ============================================================================

/**
 * UI State Service
 * Manages UI-related state
 */
class UIStateService extends BaseStateService<UIState> {
  private initialState: UIState = {
    sidebarOpen: false,
    loading: false,
    notifications: [],
    modals: [],
    breadcrumbs: []
  };

  constructor() {
    super({
      sidebarOpen: false,
      loading: false,
      notifications: [],
      modals: [],
      breadcrumbs: []
    });
  }

  // ============================================================================
  // SELECTORS
  // ============================================================================

  getSidebarOpen(): Observable<boolean> {
    return this.state$.pipe(map((state: UIState) => state.sidebarOpen));
  }

  getNotifications(): Observable<Notification[]> {
    return this.state$.pipe(map((state: UIState) => state.notifications));
  }

  getModals(): Observable<Modal[]> {
    return this.state$.pipe(map((state: UIState) => state.modals));
  }

  getBreadcrumbs(): Observable<Breadcrumb[]> {
    return this.state$.pipe(map((state: UIState) => state.breadcrumbs));
  }

  getActiveModals(): Observable<Modal[]> {
    return this.getModals().pipe(
      map((modals: Modal[]) => modals.filter(modal => modal.isOpen))
    );
  }

  // ============================================================================
  // ACTIONS
  // ============================================================================

  toggleSidebar(): void {
    const currentState = this.getCurrentState();
    this.setState({ sidebarOpen: !currentState.sidebarOpen });
  }

  setSidebarOpen(open: boolean): void {
    this.setState({ sidebarOpen: open });
  }

  addNotification(notification: Omit<Notification, 'id' | 'timestamp'>): string {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      id,
      timestamp: new Date(),
      ...notification
    };

    const currentState = this.getCurrentState();
    this.setState({
      notifications: [...currentState.notifications, newNotification]
    });

    // Auto-remove notification if specified
    if (notification.autoClose) {
      const duration = notification.duration || 5000;
      setTimeout(() => {
        this.removeNotification(id);
      }, duration);
    }

    return id;
  }

  removeNotification(id: string): void {
    const currentState = this.getCurrentState();
    this.setState({
      notifications: currentState.notifications.filter(n => n.id !== id)
    });
  }

  clearNotifications(): void {
    this.setState({ notifications: [] });
  }

  openModal(type: string, data?: any): string {
    const id = Math.random().toString(36).substr(2, 9);
    const modal: Modal = { id, type, data, isOpen: true };

    const currentState = this.getCurrentState();
    this.setState({
      modals: [...currentState.modals, modal]
    });

    return id;
  }

  closeModal(id: string): void {
    const currentState = this.getCurrentState();
    this.setState({
      modals: currentState.modals.map(modal =>
        modal.id === id ? { ...modal, isOpen: false } : modal
      )
    });
  }

  closeAllModals(): void {
    const currentState = this.getCurrentState();
    this.setState({
      modals: currentState.modals.map(modal => ({ ...modal, isOpen: false }))
    });
  }

  setBreadcrumbs(breadcrumbs: Breadcrumb[]): void {
    this.setState({ breadcrumbs });
  }

  reset(): void {
    this.setState(this.initialState);
  }
}

// ============================================================================
// COMPOSITE STATE SERVICE
// ============================================================================

/**
 * Application State Service
 * Combines all state services and provides unified access
 */
class ApplicationStateService {
  public readonly users: UserStateService;
  public readonly products: ProductStateService;
  public readonly cart: CartStateService;
  public readonly settings: AppSettingsService;
  public readonly ui: UIStateService;

  constructor() {
    this.users = new UserStateService();
    this.products = new ProductStateService();
    this.cart = new CartStateService(this.products);
    this.settings = new AppSettingsService();
    this.ui = new UIStateService();
  }

  /**
   * Get combined loading state
   */
  getGlobalLoading(): Observable<boolean> {
    return combineLatest([
      this.users.getLoading(),
      this.products.getLoading(),
      this.cart.getLoading(),
      this.settings.getLoading(),
      this.ui.getLoading()
    ], (...loadingStates: boolean[]) => loadingStates.some(loading => loading));
  }

  /**
   * Get combined error state
   */
  getGlobalError(): Observable<string | null> {
    return combineLatest([
      this.users.getError(),
      this.products.getError(),
      this.cart.getError(),
      this.settings.getError(),
      this.ui.getError()
    ], (...errors: (string | null)[]) => errors.find(error => error !== null) || null);
  }

  /**
   * Reset all state
   */
  resetAll(): void {
    this.users.reset();
    this.products.reset();
    this.cart.reset();
    this.settings.reset();
    this.ui.reset();
  }

  /**
   * Cleanup all resources
   */
  destroy(): void {
    this.users.destroy();
    this.products.destroy();
    this.cart.destroy();
    this.settings.destroy();
    this.ui.destroy();
  }
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Service State Management Examples
 */
export class ServiceStateManagementExamples {
  private appState: ApplicationStateService;

  constructor() {
    this.appState = new ApplicationStateService();
  }

  demonstrateBasicUsage(): void {
    console.log('=== Service State Management Basic Usage ===');

    // Load initial data
    this.appState.users.loadUsers();
    this.appState.products.loadProducts();

    // Subscribe to state changes
    this.appState.users.getUsers().subscribe(users => {
      console.log('Users updated:', users);
    });

    this.appState.products.getFilteredAndSortedProducts().subscribe(products => {
      console.log('Filtered products:', products);
    });

    // Update state
    this.appState.users.setSearchQuery('john');
    this.appState.products.setFilters({ category: 'Electronics', inStock: true });
  }

  demonstrateCartManagement(): void {
    console.log('=== Cart Management ===');

    // Add items to cart
    this.appState.cart.addToCart('1', 2);
    this.appState.cart.addToCart('2', 1);

    // Subscribe to cart changes
    this.appState.cart.getItems().subscribe(items => {
      console.log('Cart items:', items);
    });

    this.appState.cart.getTotal().subscribe(total => {
      console.log('Cart total:', total);
    });

    // Update cart
    this.appState.cart.updateQuantity('1', 3);
    this.appState.cart.applyDiscountCode('SAVE10');
  }

  demonstrateSettingsManagement(): void {
    console.log('=== Settings Management ===');

    // Update settings
    this.appState.settings.setTheme('dark');
    this.appState.settings.setLanguage('es');
    this.appState.settings.updateNotificationSettings({
      email: false,
      push: true
    });

    // Subscribe to settings changes
    this.appState.settings.getTheme().subscribe(theme => {
      console.log('Theme changed:', theme);
    });

    this.appState.settings.getNotificationSettings().subscribe(settings => {
      console.log('Notification settings:', settings);
    });
  }

  demonstrateUIState(): void {
    console.log('=== UI State Management ===');

    // Manage UI state
    this.appState.ui.toggleSidebar();
    this.appState.ui.addNotification({
      type: 'success',
      title: 'Success',
      message: 'Operation completed successfully',
      autoClose: true,
      duration: 3000
    });

    const modalId = this.appState.ui.openModal('confirmation', {
      title: 'Confirm Action',
      message: 'Are you sure?'
    });

    // Subscribe to UI changes
    this.appState.ui.getSidebarOpen().subscribe(isOpen => {
      console.log('Sidebar open:', isOpen);
    });

    this.appState.ui.getNotifications().subscribe(notifications => {
      console.log('Notifications:', notifications);
    });

    // Close modal after delay
    setTimeout(() => {
      this.appState.ui.closeModal(modalId);
    }, 2000);
  }

  demonstrateGlobalState(): void {
    console.log('=== Global State Management ===');

    // Monitor global loading state
    this.appState.getGlobalLoading().subscribe(loading => {
      console.log('Global loading:', loading);
    });

    // Monitor global error state
    this.appState.getGlobalError().subscribe(error => {
      if (error) {
        console.error('Global error:', error);
      }
    });

    // Trigger some operations
    this.appState.users.loadUsers();
    this.appState.products.loadProducts();
  }

  cleanup(): void {
    this.appState.destroy();
  }
}

/**
 * Interview Questions and Answers:
 * 
 * Q: When should you use service-based state management vs NgRx?
 * A: Use services for simple to medium complexity apps, shared state between few components,
 *    or when you want lighter weight solution. Use NgRx for complex apps, time-travel debugging,
 *    strict unidirectional data flow, or when you need advanced features like effects.
 * 
 * Q: How do you prevent memory leaks in service-based state management?
 * A: Use takeUntil with destroy subject, unsubscribe in ngOnDestroy, use async pipe,
 *    complete BehaviorSubjects in service destroy methods, and avoid circular references.
 * 
 * Q: What are the benefits of BehaviorSubject over Subject?
 * A: BehaviorSubject stores current value, emits immediately on subscription,
 *    provides getValue() method, and is better for state management where you need
 *    current state access.
 * 
 * Q: How do you handle async operations in service-based state management?
 * A: Use async/await or Promises in service methods, update loading/error states,
 *    handle errors with try/catch, and emit state changes after operations complete.
 * 
 * Q: How do you share state between multiple services?
 * A: Inject services into each other, use a central state service, emit events
 *    between services, or use a message bus pattern with subjects.
 */

export {
  BaseStateService,
  UserStateService,
  ProductStateService,
  CartStateService,
  AppSettingsService,
  UIStateService,
  ApplicationStateService
};