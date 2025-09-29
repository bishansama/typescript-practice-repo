/**
 * NgRx State Management Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Actions and Action Creators
 * - Reducers and State Management
 * - Effects for Side Effects
 * - Selectors for State Queries
 * - Store Configuration
 * - Entity Management
 * - Real-world patterns
 */

// ============================================================================
// MOCK NGRX TYPES (for demonstration without actual NgRx dependency)
// ============================================================================

interface Action {
  type: string;
  [key: string]: any;
}

interface ActionCreator<T extends Action = Action> {
  (...args: any[]): T;
  type: string;
}

interface Reducer<T> {
  (state: T | undefined, action: Action): T;
}

interface Selector<T, R> {
  (state: T): R;
}

interface Effect {
  (actions$: Observable<Action>): Observable<Action>;
}

interface Store<T> {
  select<R>(selector: Selector<T, R>): Observable<R>;
  dispatch(action: Action): void;
}

// Mock Observable and operators
interface Observable<T> {
  pipe(...operators: any[]): Observable<any>;
  subscribe(observer: any): any;
}

const of = <T>(value: T): Observable<T> => ({
  pipe: (...operators: any[]) => of(value),
  subscribe: (observer: any) => {
    if (typeof observer === 'function') {
      observer(value);
    } else {
      observer.next?.(value);
      observer.complete?.();
    }
    return { unsubscribe: () => {} };
  }
});

const map = <T, R>(fn: (value: T) => R) => (source: Observable<T>): Observable<R> => 
  of(fn as any);

const switchMap = <T, R>(fn: (value: T) => Observable<R>) => (source: Observable<T>): Observable<R> => 
  of({} as R);

const catchError = <T>(fn: (error: any) => Observable<T>) => (source: Observable<T>): Observable<T> => 
  source;

const tap = <T>(fn: (value: T) => void) => (source: Observable<T>): Observable<T> => 
  source;

// ============================================================================
// STATE INTERFACES
// ============================================================================

/**
 * User State Interface
 */
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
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
  pagination: PaginationState;
}

interface UserFilters {
  role?: string;
  isActive?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

/**
 * Product State Interface
 */
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl?: string;
  tags: string[];
}

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  categories: string[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  sortBy: 'name' | 'price' | 'category';
  sortOrder: 'asc' | 'desc';
  filters: ProductFilters;
}

interface ProductFilters {
  category?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  inStock?: boolean;
  tags?: string[];
}

/**
 * Shopping Cart State Interface
 */
interface CartItem {
  productId: string;
  quantity: number;
  price: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  discountCode?: string;
  discountAmount: number;
  loading: boolean;
  error: string | null;
}

/**
 * Application State Interface
 */
interface AppState {
  users: UserState;
  products: ProductState;
  cart: CartState;
  ui: UIState;
}

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
  loading: boolean;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  autoClose?: boolean;
}

// ============================================================================
// ACTIONS
// ============================================================================

/**
 * User Actions
 */
namespace UserActions {
  // Load Users
  export const loadUsers = (): Action => ({
    type: '[User] Load Users'
  });

  export const loadUsersSuccess = (users: User[]): Action => ({
    type: '[User] Load Users Success',
    users
  });

  export const loadUsersFailure = (error: string): Action => ({
    type: '[User] Load Users Failure',
    error
  });

  // Select User
  export const selectUser = (userId: string): Action => ({
    type: '[User] Select User',
    userId
  });

  export const clearSelectedUser = (): Action => ({
    type: '[User] Clear Selected User'
  });

  // Create User
  export const createUser = (user: Omit<User, 'id' | 'createdAt'>): Action => ({
    type: '[User] Create User',
    user
  });

  export const createUserSuccess = (user: User): Action => ({
    type: '[User] Create User Success',
    user
  });

  export const createUserFailure = (error: string): Action => ({
    type: '[User] Create User Failure',
    error
  });

  // Update User
  export const updateUser = (userId: string, updates: Partial<User>): Action => ({
    type: '[User] Update User',
    userId,
    updates
  });

  export const updateUserSuccess = (user: User): Action => ({
    type: '[User] Update User Success',
    user
  });

  export const updateUserFailure = (error: string): Action => ({
    type: '[User] Update User Failure',
    error
  });

  // Delete User
  export const deleteUser = (userId: string): Action => ({
    type: '[User] Delete User',
    userId
  });

  export const deleteUserSuccess = (userId: string): Action => ({
    type: '[User] Delete User Success',
    userId
  });

  export const deleteUserFailure = (error: string): Action => ({
    type: '[User] Delete User Failure',
    error
  });

  // Search and Filter
  export const setSearchQuery = (query: string): Action => ({
    type: '[User] Set Search Query',
    query
  });

  export const setFilters = (filters: UserFilters): Action => ({
    type: '[User] Set Filters',
    filters
  });

  export const setPagination = (pagination: Partial<PaginationState>): Action => ({
    type: '[User] Set Pagination',
    pagination
  });
}

/**
 * Product Actions
 */
namespace ProductActions {
  export const loadProducts = (): Action => ({
    type: '[Product] Load Products'
  });

  export const loadProductsSuccess = (products: Product[]): Action => ({
    type: '[Product] Load Products Success',
    products
  });

  export const loadProductsFailure = (error: string): Action => ({
    type: '[Product] Load Products Failure',
    error
  });

  export const selectProduct = (productId: string): Action => ({
    type: '[Product] Select Product',
    productId
  });

  export const setSearchQuery = (query: string): Action => ({
    type: '[Product] Set Search Query',
    query
  });

  export const setSorting = (sortBy: string, sortOrder: 'asc' | 'desc'): Action => ({
    type: '[Product] Set Sorting',
    sortBy,
    sortOrder
  });

  export const setFilters = (filters: ProductFilters): Action => ({
    type: '[Product] Set Filters',
    filters
  });
}

/**
 * Cart Actions
 */
namespace CartActions {
  export const addToCart = (productId: string, quantity: number = 1): Action => ({
    type: '[Cart] Add To Cart',
    productId,
    quantity
  });

  export const removeFromCart = (productId: string): Action => ({
    type: '[Cart] Remove From Cart',
    productId
  });

  export const updateQuantity = (productId: string, quantity: number): Action => ({
    type: '[Cart] Update Quantity',
    productId,
    quantity
  });

  export const clearCart = (): Action => ({
    type: '[Cart] Clear Cart'
  });

  export const applyDiscount = (discountCode: string): Action => ({
    type: '[Cart] Apply Discount',
    discountCode
  });

  export const applyDiscountSuccess = (discountAmount: number): Action => ({
    type: '[Cart] Apply Discount Success',
    discountAmount
  });

  export const applyDiscountFailure = (error: string): Action => ({
    type: '[Cart] Apply Discount Failure',
    error
  });
}

/**
 * UI Actions
 */
namespace UIActions {
  export const toggleSidebar = (): Action => ({
    type: '[UI] Toggle Sidebar'
  });

  export const setTheme = (theme: 'light' | 'dark'): Action => ({
    type: '[UI] Set Theme',
    theme
  });

  export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>): Action => ({
    type: '[UI] Add Notification',
    notification
  });

  export const removeNotification = (notificationId: string): Action => ({
    type: '[UI] Remove Notification',
    notificationId
  });

  export const clearNotifications = (): Action => ({
    type: '[UI] Clear Notifications'
  });

  export const setLoading = (loading: boolean): Action => ({
    type: '[UI] Set Loading',
    loading
  });
}

// ============================================================================
// REDUCERS
// ============================================================================

/**
 * User Reducer
 */
const initialUserState: UserState = {
  users: [],
  selectedUser: null,
  loading: false,
  error: null,
  searchQuery: '',
  filters: {},
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0
  }
};

const userReducer: Reducer<UserState> = (
  state = initialUserState,
  action: Action
): UserState => {
  switch (action.type) {
    case '[User] Load Users':
      return {
        ...state,
        loading: true,
        error: null
      };

    case '[User] Load Users Success':
      return {
        ...state,
        users: action.users,
        loading: false,
        error: null,
        pagination: {
          ...state.pagination,
          total: action.users.length
        }
      };

    case '[User] Load Users Failure':
      return {
        ...state,
        loading: false,
        error: action.error
      };

    case '[User] Select User':
      let selectedUser: User | null = null;
      for (let i = 0; i < state.users.length; i++) {
        if (state.users[i].id === action.userId) {
          selectedUser = state.users[i];
          break;
        }
      }
      return {
        ...state,
        selectedUser: selectedUser
      };

    case '[User] Clear Selected User':
      return {
        ...state,
        selectedUser: null
      };

    case '[User] Create User Success':
      return {
        ...state,
        users: [...state.users, action.user],
        loading: false,
        error: null
      };

    case '[User] Update User Success':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.user.id ? action.user : user
        ),
        selectedUser: state.selectedUser?.id === action.user.id ? action.user : state.selectedUser,
        loading: false,
        error: null
      };

    case '[User] Delete User Success':
      return {
        ...state,
        users: state.users.filter(user => user.id !== action.userId),
        selectedUser: state.selectedUser?.id === action.userId ? null : state.selectedUser,
        loading: false,
        error: null
      };

    case '[User] Set Search Query':
      return {
        ...state,
        searchQuery: action.query,
        pagination: {
          ...state.pagination,
          page: 1 // Reset to first page on search
        }
      };

    case '[User] Set Filters':
      return {
        ...state,
        filters: action.filters,
        pagination: {
          ...state.pagination,
          page: 1 // Reset to first page on filter change
        }
      };

    case '[User] Set Pagination':
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.pagination
        }
      };

    default:
      return state;
  }
};

/**
 * Product Reducer
 */
const initialProductState: ProductState = {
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

const productReducer: Reducer<ProductState> = (
  state = initialProductState,
  action: Action
): ProductState => {
  switch (action.type) {
    case '[Product] Load Products':
      return {
        ...state,
        loading: true,
        error: null
      };

    case '[Product] Load Products Success':
      // Create unique categories array without using Set
      const allCategories = action.products.map((p: Product) => p.category);
      const categories: string[] = [];
      for (let i = 0; i < allCategories.length; i++) {
        if (categories.indexOf(allCategories[i]) === -1) {
          categories.push(allCategories[i]);
        }
      }
      return {
        ...state,
        products: action.products,
        categories,
        loading: false,
        error: null
      };

    case '[Product] Load Products Failure':
      return {
        ...state,
        loading: false,
        error: action.error
      };

    case '[Product] Select Product':
      let selectedProduct: Product | null = null;
      for (let i = 0; i < state.products.length; i++) {
        if (state.products[i].id === action.productId) {
          selectedProduct = state.products[i];
          break;
        }
      }
      return {
        ...state,
        selectedProduct: selectedProduct
      };

    case '[Product] Set Search Query':
      return {
        ...state,
        searchQuery: action.query
      };

    case '[Product] Set Sorting':
      return {
        ...state,
        sortBy: action.sortBy,
        sortOrder: action.sortOrder
      };

    case '[Product] Set Filters':
      return {
        ...state,
        filters: action.filters
      };

    default:
      return state;
  }
};

/**
 * Cart Reducer
 */
const initialCartState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
  discountAmount: 0,
  loading: false,
  error: null
};

const cartReducer: Reducer<CartState> = (
  state = initialCartState,
  action: Action
): CartState => {
  switch (action.type) {
    case '[Cart] Add To Cart': {
      let existingItem: CartItem | undefined;
      for (let i = 0; i < state.items.length; i++) {
        if (state.items[i].productId === action.productId) {
          existingItem = state.items[i];
          break;
        }
      }
      let newItems: CartItem[];

      if (existingItem) {
        newItems = state.items.map(item =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity + action.quantity }
            : item
        );
      } else {
        // In a real app, you'd get the price from the product
        const newItem: CartItem = {
          productId: action.productId,
          quantity: action.quantity,
          price: 0 // Would be fetched from product
        };
        newItems = [...state.items, newItem];
      }

      return {
        ...state,
        items: newItems,
        itemCount: newItems.reduce((count, item) => count + item.quantity, 0),
        total: newItems.reduce((total, item) => total + (item.price * item.quantity), 0)
      };
    }

    case '[Cart] Remove From Cart': {
      const newItems = state.items.filter(item => item.productId !== action.productId);
      return {
        ...state,
        items: newItems,
        itemCount: newItems.reduce((count, item) => count + item.quantity, 0),
        total: newItems.reduce((total, item) => total + (item.price * item.quantity), 0)
      };
    }

    case '[Cart] Update Quantity': {
      const newItems = state.items.map(item =>
        item.productId === action.productId
          ? { ...item, quantity: action.quantity }
          : item
      ).filter(item => item.quantity > 0);

      return {
        ...state,
        items: newItems,
        itemCount: newItems.reduce((count, item) => count + item.quantity, 0),
        total: newItems.reduce((total, item) => total + (item.price * item.quantity), 0)
      };
    }

    case '[Cart] Clear Cart':
      return {
        ...state,
        items: [],
        total: 0,
        itemCount: 0,
        discountAmount: 0
      };

    case '[Cart] Apply Discount Success':
      return {
        ...state,
        discountAmount: action.discountAmount,
        loading: false,
        error: null
      };

    case '[Cart] Apply Discount Failure':
      return {
        ...state,
        loading: false,
        error: action.error
      };

    default:
      return state;
  }
};

/**
 * UI Reducer
 */
const initialUIState: UIState = {
  sidebarOpen: false,
  theme: 'light',
  notifications: [],
  loading: false
};

const uiReducer: Reducer<UIState> = (
  state = initialUIState,
  action: Action
): UIState => {
  switch (action.type) {
    case '[UI] Toggle Sidebar':
      return {
        ...state,
        sidebarOpen: !state.sidebarOpen
      };

    case '[UI] Set Theme':
      return {
        ...state,
        theme: action.theme
      };

    case '[UI] Add Notification': {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        ...action.notification
      };
      return {
        ...state,
        notifications: [...state.notifications, notification]
      };
    }

    case '[UI] Remove Notification':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.notificationId)
      };

    case '[UI] Clear Notifications':
      return {
        ...state,
        notifications: []
      };

    case '[UI] Set Loading':
      return {
        ...state,
        loading: action.loading
      };

    default:
      return state;
  }
};

/**
 * Root Reducer
 */
const rootReducer = {
  users: userReducer,
  products: productReducer,
  cart: cartReducer,
  ui: uiReducer
};

// ============================================================================
// SELECTORS
// ============================================================================

/**
 * User Selectors
 */
namespace UserSelectors {
  // Basic selectors
  export const selectUserState = (state: AppState): UserState => state.users;
  export const selectUsers = (state: AppState): User[] => state.users.users;
  export const selectSelectedUser = (state: AppState): User | null => state.users.selectedUser;
  export const selectUserLoading = (state: AppState): boolean => state.users.loading;
  export const selectUserError = (state: AppState): string | null => state.users.error;
  export const selectSearchQuery = (state: AppState): string => state.users.searchQuery;
  export const selectFilters = (state: AppState): UserFilters => state.users.filters;
  export const selectPagination = (state: AppState): PaginationState => state.users.pagination;

  // Computed selectors
  export const selectFilteredUsers = (state: AppState): User[] => {
    const users = selectUsers(state);
    const searchQuery = selectSearchQuery(state);
    const filters = selectFilters(state);

    return users.filter(user => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (user.name.toLowerCase().indexOf(query) === -1 && 
            user.email.toLowerCase().indexOf(query) === -1) {
          return false;
        }
      }

      // Role filter
      if (filters.role && user.role !== filters.role) {
        return false;
      }

      // Active status filter
      if (filters.isActive !== undefined && user.isActive !== filters.isActive) {
        return false;
      }

      // Date range filter
      if (filters.dateRange) {
        const userDate = new Date(user.createdAt.toString());
        if (userDate < filters.dateRange.start || userDate > filters.dateRange.end) {
          return false;
        }
      }

      return true;
    });
  };

  export const selectPaginatedUsers = (state: AppState): User[] => {
    const filteredUsers = selectFilteredUsers(state);
    const pagination = selectPagination(state);
    const startIndex = (pagination.page - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    return filteredUsers.slice(startIndex, endIndex);
  };

  export const selectUserById = (userId: string) => (state: AppState): User | undefined => {
    const users = selectUsers(state);
    for (let i = 0; i < users.length; i++) {
      if (users[i].id === userId) {
        return users[i];
      }
    }
    return undefined;
  };

  export const selectActiveUsers = (state: AppState): User[] => {
    return selectUsers(state).filter(user => user.isActive);
  };

  export const selectUsersByRole = (role: string) => (state: AppState): User[] => {
    return selectUsers(state).filter(user => user.role === role);
  };
}

/**
 * Product Selectors
 */
namespace ProductSelectors {
  export const selectProductState = (state: AppState): ProductState => state.products;
  export const selectProducts = (state: AppState): Product[] => state.products.products;
  export const selectSelectedProduct = (state: AppState): Product | null => state.products.selectedProduct;
  export const selectCategories = (state: AppState): string[] => state.products.categories;
  export const selectProductLoading = (state: AppState): boolean => state.products.loading;
  export const selectProductError = (state: AppState): string | null => state.products.error;

  export const selectFilteredAndSortedProducts = (state: AppState): Product[] => {
    const products = selectProducts(state);
    const { searchQuery, sortBy, sortOrder, filters } = selectProductState(state);

    // Filter products
    let filteredProducts = products.filter(product => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (product.name.toLowerCase().indexOf(query) === -1 && 
            product.description.toLowerCase().indexOf(query) === -1) {
          return false;
        }
      }

      // Category filter
      if (filters.category && product.category !== filters.category) {
        return false;
      }

      // Stock filter
      if (filters.inStock !== undefined && product.inStock !== filters.inStock) {
        return false;
      }

      // Price range filter
      if (filters.priceRange) {
        if (product.price < filters.priceRange.min || product.price > filters.priceRange.max) {
          return false;
        }
      }

      // Tags filter
      if (filters.tags && filters.tags.length > 0) {
        var hasMatchingTag = false;
        for (var i = 0; i < filters.tags.length; i++) {
          for (var j = 0; j < product.tags.length; j++) {
            if (product.tags[j] === filters.tags[i]) {
              hasMatchingTag = true;
              break;
            }
          }
          if (hasMatchingTag) break;
        }
        if (!hasMatchingTag) {
          return false;
        }
      }

      return true;
    });

    // Sort products
    filteredProducts.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filteredProducts;
  };

  export const selectProductById = (productId: string) => (state: AppState): Product | undefined => {
    const products = selectProducts(state);
    for (let i = 0; i < products.length; i++) {
      if (products[i].id === productId) {
        return products[i];
      }
    }
    return undefined;
  };

  export const selectProductsByCategory = (category: string) => (state: AppState): Product[] => {
    return selectProducts(state).filter(product => product.category === category);
  };
}

/**
 * Cart Selectors
 */
namespace CartSelectors {
  export const selectCartState = (state: AppState): CartState => state.cart;
  export const selectCartItems = (state: AppState): CartItem[] => state.cart.items;
  export const selectCartTotal = (state: AppState): number => state.cart.total;
  export const selectCartItemCount = (state: AppState): number => state.cart.itemCount;
  export const selectDiscountAmount = (state: AppState): number => state.cart.discountAmount;

  export const selectCartItemByProductId = (productId: string) => (state: AppState): CartItem | undefined => {
    const items = selectCartItems(state);
    for (let i = 0; i < items.length; i++) {
      if (items[i].productId === productId) {
        return items[i];
      }
    }
    return undefined;
  };

  export const selectCartSubtotal = (state: AppState): number => {
    return selectCartTotal(state) - selectDiscountAmount(state);
  };

  export const selectIsCartEmpty = (state: AppState): boolean => {
    return selectCartItemCount(state) === 0;
  };
}

/**
 * UI Selectors
 */
namespace UISelectors {
  export const selectUIState = (state: AppState): UIState => state.ui;
  export const selectSidebarOpen = (state: AppState): boolean => state.ui.sidebarOpen;
  export const selectTheme = (state: AppState): string => state.ui.theme;
  export const selectNotifications = (state: AppState): Notification[] => state.ui.notifications;
  export const selectUILoading = (state: AppState): boolean => state.ui.loading;

  export const selectNotificationsByType = (type: string) => (state: AppState): Notification[] => {
    return selectNotifications(state).filter(notification => notification.type === type);
  };

  export const selectHasNotifications = (state: AppState): boolean => {
    return selectNotifications(state).length > 0;
  };
}

// ============================================================================
// EFFECTS (Side Effects)
// ============================================================================

/**
 * User Effects
 */
class UserEffects {
  // Mock HTTP service
  private userService = {
    getUsers: (): Observable<User[]> => of([]),
    createUser: (user: any): Observable<User> => of({} as User),
    updateUser: (id: string, updates: any): Observable<User> => of({} as User),
    deleteUser: (id: string): Observable<void> => of(undefined)
  };

  loadUsers$ = (actions$: Observable<Action>): Observable<Action> => {
    return actions$.pipe(
      // In real NgRx, you'd use ofType operator
      switchMap((action: Action) => {
        if (action.type === '[User] Load Users') {
          return this.userService.getUsers().pipe(
            map((users: User[]) => UserActions.loadUsersSuccess(users)),
            catchError((error: any) => of(UserActions.loadUsersFailure(error.message)))
          );
        }
        return of(action);
      })
    );
  };

  createUser$ = (actions$: Observable<Action>): Observable<Action> => {
    return actions$.pipe(
      switchMap((action: Action) => {
        if (action.type === '[User] Create User') {
          return this.userService.createUser(action.user).pipe(
            map((user: User) => UserActions.createUserSuccess(user)),
            catchError((error: any) => of(UserActions.createUserFailure(error.message)))
          );
        }
        return of(action);
      })
    );
  };

  updateUser$ = (actions$: Observable<Action>): Observable<Action> => {
    return actions$.pipe(
      switchMap((action: Action) => {
        if (action.type === '[User] Update User') {
          return this.userService.updateUser(action.userId, action.updates).pipe(
            map((user: User) => UserActions.updateUserSuccess(user)),
            catchError((error: any) => of(UserActions.updateUserFailure(error.message)))
          );
        }
        return of(action);
      })
    );
  };

  deleteUser$ = (actions$: Observable<Action>): Observable<Action> => {
    return actions$.pipe(
      switchMap((action: Action) => {
        if (action.type === '[User] Delete User') {
          return this.userService.deleteUser(action.userId).pipe(
            map(() => UserActions.deleteUserSuccess(action.userId)),
            catchError((error: any) => of(UserActions.deleteUserFailure(error.message)))
          );
        }
        return of(action);
      })
    );
  };
}

/**
 * Cart Effects
 */
class CartEffects {
  private discountService = {
    validateDiscount: (code: string): Observable<{ valid: boolean; amount: number }> => 
      of({ valid: true, amount: 10 })
  };

  applyDiscount$ = (actions$: Observable<Action>): Observable<Action> => {
    return actions$.pipe(
      switchMap((action: Action) => {
        if (action.type === '[Cart] Apply Discount') {
          return this.discountService.validateDiscount(action.discountCode).pipe(
            map((result: any) => {
              if (result.valid) {
                return CartActions.applyDiscountSuccess(result.amount);
              } else {
                return CartActions.applyDiscountFailure('Invalid discount code');
              }
            }),
            catchError((error: any) => of(CartActions.applyDiscountFailure(error.message)))
          );
        }
        return of(action);
      })
    );
  };
}

// ============================================================================
// STORE CONFIGURATION
// ============================================================================

/**
 * Store Configuration
 */
class StoreConfig {
  static createStore(): Store<AppState> {
    // Mock store implementation
    let currentState: AppState = {
      users: initialUserState,
      products: initialProductState,
      cart: initialCartState,
      ui: initialUIState
    };

    const listeners: Array<(state: AppState) => void> = [];

    return {
      select: <R>(selector: Selector<AppState, R>): Observable<R> => {
        return of(selector(currentState));
      },

      dispatch: (action: Action): void => {
        // Apply reducers
        const newState: AppState = {
          users: userReducer(currentState.users, action),
          products: productReducer(currentState.products, action),
          cart: cartReducer(currentState.cart, action),
          ui: uiReducer(currentState.ui, action)
        };

        currentState = newState;

        // Notify listeners
        listeners.forEach(listener => listener(currentState));
      }
    };
  }
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * NgRx Usage Examples
 */
export class NgRxExamples {
  private store: Store<AppState>;

  constructor() {
    this.store = StoreConfig.createStore();
  }

  demonstrateBasicUsage(): void {
    console.log('=== NgRx Basic Usage ===');

    // Dispatch actions
    this.store.dispatch(UserActions.loadUsers());
    this.store.dispatch(UserActions.setSearchQuery('john'));
    this.store.dispatch(UserActions.setFilters({ role: 'admin', isActive: true }));

    // Select data
    this.store.select(UserSelectors.selectUsers).subscribe((users: User[]) => {
      console.log('All users:', users);
    });

    this.store.select(UserSelectors.selectFilteredUsers).subscribe((filteredUsers: User[]) => {
      console.log('Filtered users:', filteredUsers);
    });

    this.store.select(UserSelectors.selectUserLoading).subscribe((loading: boolean) => {
      console.log('Loading state:', loading);
    });
  }

  demonstrateCartManagement(): void {
    console.log('=== Cart Management ===');

    // Add items to cart
    this.store.dispatch(CartActions.addToCart('product-1', 2));
    this.store.dispatch(CartActions.addToCart('product-2', 1));

    // Update quantity
    this.store.dispatch(CartActions.updateQuantity('product-1', 3));

    // Apply discount
    this.store.dispatch(CartActions.applyDiscount('SAVE10'));

    // Select cart data
    this.store.select(CartSelectors.selectCartItems).subscribe((items: CartItem[]) => {
      console.log('Cart items:', items);
    });

    this.store.select(CartSelectors.selectCartTotal).subscribe((total: number) => {
      console.log('Cart total:', total);
    });

    this.store.select(CartSelectors.selectCartItemCount).subscribe((count: number) => {
      console.log('Item count:', count);
    });
  }

  demonstrateUIState(): void {
    console.log('=== UI State Management ===');

    // Toggle sidebar
    this.store.dispatch(UIActions.toggleSidebar());

    // Set theme
    this.store.dispatch(UIActions.setTheme('dark'));

    // Add notifications
    this.store.dispatch(UIActions.addNotification({
      type: 'success',
      message: 'User created successfully',
      autoClose: true
    }));

    this.store.dispatch(UIActions.addNotification({
      type: 'error',
      message: 'Failed to load data'
    }));

    // Select UI state
    this.store.select(UISelectors.selectSidebarOpen).subscribe((isOpen: boolean) => {
      console.log('Sidebar open:', isOpen);
    });

    this.store.select(UISelectors.selectTheme).subscribe((theme: 'light' | 'dark') => {
      console.log('Current theme:', theme);
    });

    this.store.select(UISelectors.selectNotifications).subscribe((notifications: Notification[]) => {
      console.log('Notifications:', notifications);
    });
  }

  demonstrateAdvancedSelectors(): void {
    console.log('=== Advanced Selectors ===');

    // Parameterized selectors
    this.store.select(UserSelectors.selectUserById('user-1')).subscribe((user: User | null) => {
      console.log('User by ID:', user);
    });

    this.store.select(UserSelectors.selectUsersByRole('admin')).subscribe((admins: User[]) => {
      console.log('Admin users:', admins);
    });

    this.store.select(ProductSelectors.selectProductsByCategory('electronics')).subscribe((products: Product[]) => {
      console.log('Electronics products:', products);
    });

    // Computed selectors
    this.store.select(CartSelectors.selectCartSubtotal).subscribe((subtotal: number) => {
      console.log('Cart subtotal:', subtotal);
    });

    this.store.select(CartSelectors.selectIsCartEmpty).subscribe((isEmpty: boolean) => {
      console.log('Cart is empty:', isEmpty);
    });
  }
}

/**
 * Interview Questions and Answers:
 * 
 * Q: What is NgRx and why would you use it?
 * A: NgRx is a reactive state management library for Angular based on Redux pattern.
 *    Benefits: Predictable state updates, time-travel debugging, better testing,
 *    centralized state, immutable updates, and reactive programming.
 * 
 * Q: Explain the NgRx data flow.
 * A: Component dispatches Action → Action goes to Reducer → Reducer updates State →
 *    Store notifies Components via Selectors → Effects handle side effects and
 *    dispatch new Actions.
 * 
 * Q: What are Actions in NgRx?
 * A: Actions are plain objects that describe what happened in the application.
 *    They have a type property and optional payload. They're the only way to
 *    trigger state changes.
 * 
 * Q: What are Reducers?
 * A: Pure functions that take current state and action, return new state.
 *    They must be pure (no side effects), immutable, and synchronous.
 * 
 * Q: What are Effects?
 * A: Handle side effects like HTTP requests, routing, localStorage operations.
 *    They listen to actions, perform async operations, and dispatch new actions.
 * 
 * Q: What are Selectors?
 * A: Functions that extract and compute derived state from the store.
 *    They provide memoization, composability, and testability.
 * 
 * Q: When should you use NgRx?
 * A: Complex state management, shared state across components, undo/redo,
 *    real-time data, offline support, or when you need predictable state updates.
 */

export {
  UserActions,
  ProductActions,
  CartActions,
  UIActions,
  UserSelectors,
  ProductSelectors,
  CartSelectors,
  UISelectors,
  userReducer,
  productReducer,
  cartReducer,
  uiReducer,
  UserEffects,
  CartEffects,
  StoreConfig
};