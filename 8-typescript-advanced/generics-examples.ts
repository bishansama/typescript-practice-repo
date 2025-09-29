/**
 * TypeScript Generics Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Basic and advanced generics
 * - Generic constraints
 * - Conditional types
 * - Utility types
 * - Generic classes and interfaces
 * - Real-world Angular patterns
 */

// ============================================================================
// BASIC GENERICS
// ============================================================================

/**
 * Basic Generic Function
 * Demonstrates type parameter usage
 */
function identity<T>(arg: T): T {
  return arg;
}

// Usage examples
const stringResult = identity<string>("Hello");
const numberResult = identity<number>(42);
const booleanResult = identity(true); // Type inference

/**
 * Generic Array Function
 * Working with generic arrays
 */
function getFirstElement<T>(arr: T[]): T | undefined {
  return arr.length > 0 ? arr[0] : undefined;
}

// Usage
const firstString = getFirstElement(['a', 'b', 'c']); // string | undefined
const firstNumber = getFirstElement([1, 2, 3]); // number | undefined

/**
 * Multiple Type Parameters
 * Using multiple generic types
 */
function pair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

const stringNumberPair = pair("hello", 42); // [string, number]
const booleanArrayPair = pair(true, [1, 2, 3]); // [boolean, number[]]

// ============================================================================
// GENERIC INTERFACES
// ============================================================================

/**
 * Generic Interface for API Response
 * Common pattern in Angular applications
 */
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: Date;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

// Usage with different data types
interface User {
  id: number;
  name: string;
  email: string;
}

interface Product {
  id: string;
  title: string;
  price: number;
  category: string;
}

const userResponse: ApiResponse<User> = {
  data: { id: 1, name: "John", email: "john@example.com" },
  success: true,
  timestamp: new Date()
};

const productsResponse: ApiResponse<Product[]> = {
  data: [
    { id: "1", title: "Laptop", price: 999, category: "Electronics" },
    { id: "2", title: "Book", price: 29, category: "Education" }
  ],
  success: true,
  timestamp: new Date(),
  meta: { total: 2, page: 1, limit: 10 }
};

/**
 * Generic Repository Interface
 * Common data access pattern
 */
interface Repository<T, K = string> {
  findById(id: K): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(entity: Omit<T, 'id'>): Promise<T>;
  update(id: K, entity: Partial<T>): Promise<T>;
  delete(id: K): Promise<boolean>;
  findBy(criteria: Partial<T>): Promise<T[]>;
}

// Implementation example
class UserRepository implements Repository<User, number> {
  private users: User[] = [];
  
  async findById(id: number): Promise<User | null> {
    return this.users.find(user => user.id === id) || null;
  }
  
  async findAll(): Promise<User[]> {
    return [...this.users];
  }
  
  async create(userData: Omit<User, 'id'>): Promise<User> {
    const newUser: User = {
      id: Math.max(...this.users.map(u => u.id), 0) + 1,
      ...userData
    };
    this.users.push(newUser);
    return newUser;
  }
  
  async update(id: number, userData: Partial<User>): Promise<User> {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) {
      throw new Error('User not found');
    }
    
    this.users[index] = { ...this.users[index], ...userData };
    return this.users[index];
  }
  
  async delete(id: number): Promise<boolean> {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) {
      return false;
    }
    
    this.users.splice(index, 1);
    return true;
  }
  
  async findBy(criteria: Partial<User>): Promise<User[]> {
    return this.users.filter(user => {
      return Object.entries(criteria).every(([key, value]) => 
        user[key as keyof User] === value
      );
    });
  }
}

// ============================================================================
// GENERIC CLASSES
// ============================================================================

/**
 * Generic Observable-like Class
 * Demonstrates generic class implementation
 */
class SimpleObservable<T> {
  private subscribers: Array<(value: T) => void> = [];
  
  constructor(private value?: T) {}
  
  subscribe(callback: (value: T) => void): () => void {
    this.subscribers.push(callback);
    
    // If we have a value, emit it immediately
    if (this.value !== undefined) {
      callback(this.value);
    }
    
    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }
  
  next(value: T): void {
    this.value = value;
    this.subscribers.forEach(callback => callback(value));
  }
  
  map<U>(transform: (value: T) => U): SimpleObservable<U> {
    const mapped = new SimpleObservable<U>();
    
    this.subscribe(value => {
      mapped.next(transform(value));
    });
    
    return mapped;
  }
  
  filter(predicate: (value: T) => boolean): SimpleObservable<T> {
    const filtered = new SimpleObservable<T>();
    
    this.subscribe(value => {
      if (predicate(value)) {
        filtered.next(value);
      }
    });
    
    return filtered;
  }
}

// Usage
const numberStream = new SimpleObservable<number>();
const stringStream = numberStream.map(n => `Number: ${n}`);
const evenNumbers = numberStream.filter(n => n % 2 === 0);

/**
 * Generic Cache Class
 * Demonstrates generic class with constraints
 */
class Cache<K extends string | number, V> {
  private cache = new Map<K, { value: V; timestamp: number; ttl?: number }>();
  
  set(key: K, value: V, ttl?: number): void {
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl
    });
  }
  
  get(key: K): V | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    // Check if expired
    if (entry.ttl && Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value;
  }
  
  has(key: K): boolean {
    return this.get(key) !== null;
  }
  
  delete(key: K): boolean {
    return this.cache.delete(key);
  }
  
  clear(): void {
    this.cache.clear();
  }
  
  size(): number {
    return this.cache.size;
  }
  
  keys(): K[] {
    return Array.from(this.cache.keys());
  }
  
  values(): V[] {
    return Array.from(this.cache.values()).map(entry => entry.value);
  }
}

// Usage
const userCache = new Cache<number, User>();
const configCache = new Cache<string, any>();

// ============================================================================
// GENERIC CONSTRAINTS
// ============================================================================

/**
 * Generic constraint with extends
 * Limiting generic types to specific shapes
 */
interface Identifiable {
  id: string | number;
}

function updateEntity<T extends Identifiable>(
  entities: T[], 
  id: T['id'], 
  updates: Partial<T>
): T[] {
  return entities.map(entity => 
    entity.id === id ? { ...entity, ...updates } : entity
  );
}

// Usage
const users: User[] = [
  { id: 1, name: "John", email: "john@example.com" },
  { id: 2, name: "Jane", email: "jane@example.com" }
];

const updatedUsers = updateEntity(users, 1, { name: "John Doe" });

/**
 * Keyof constraint
 * Working with object keys
 */
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

function setProperty<T, K extends keyof T>(obj: T, key: K, value: T[K]): T {
  return { ...obj, [key]: value };
}

// Usage
const user: User = { id: 1, name: "John", email: "john@example.com" };
const userName = getProperty(user, 'name'); // string
const userWithNewEmail = setProperty(user, 'email', 'newemail@example.com');

/**
 * Multiple constraints
 * Combining multiple type constraints
 */
interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

interface Versioned {
  version: number;
}

function createAuditLog<T extends Identifiable & Timestamped & Versioned>(
  entity: T,
  action: 'create' | 'update' | 'delete'
): string {
  return `${action.toUpperCase()} entity ${entity.id} (v${entity.version}) at ${entity.updatedAt.toISOString()}`;
}

// ============================================================================
// CONDITIONAL TYPES
// ============================================================================

/**
 * Basic conditional type
 * Type selection based on conditions
 */
type ApiResult<T> = T extends string 
  ? { message: T } 
  : T extends number 
    ? { count: T }
    : { data: T };

// Usage
type StringResult = ApiResult<string>; // { message: string }
type NumberResult = ApiResult<number>; // { count: number }
type ObjectResult = ApiResult<User>; // { data: User }

/**
 * Conditional type with infer
 * Extracting types from generic types
 */
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

// Usage
type StringFromPromise = UnwrapPromise<Promise<string>>; // string
type NumberFromValue = UnwrapPromise<number>; // number

/**
 * Array element type extraction
 */
type ArrayElement<T> = T extends (infer U)[] ? U : never;

// Usage
type StringElement = ArrayElement<string[]>; // string
type UserElement = ArrayElement<User[]>; // User

/**
 * Function parameter extraction
 */
type Parameters<T> = T extends (...args: infer P) => any ? P : never;
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// Usage
type AddParams = Parameters<(a: number, b: number) => number>; // [number, number]
type AddReturn = ReturnType<(a: number, b: number) => number>; // number

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Custom utility types
 * Building reusable type transformations
 */

// Make all properties optional except specified ones
type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;

// Usage
type UserUpdate = PartialExcept<User, 'id'>; // { id: number; name?: string; email?: string }

// Make specific properties required
type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Usage
interface OptionalUser {
  id?: number;
  name?: string;
  email?: string;
}

type UserWithRequiredEmail = RequireFields<OptionalUser, 'email'>; 
// { id?: number; name?: string; email: string }

// Deep partial type
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Usage
interface NestedConfig {
  database: {
    host: string;
    port: number;
    credentials: {
      username: string;
      password: string;
    };
  };
  api: {
    baseUrl: string;
    timeout: number;
  };
}

type PartialConfig = DeepPartial<NestedConfig>;
// All properties and nested properties become optional

// ============================================================================
// ANGULAR-SPECIFIC GENERIC PATTERNS
// ============================================================================

/**
 * Generic Angular Service
 * Common service pattern with generics
 */
abstract class BaseService<T, K = string> {
  protected abstract apiUrl: string;
  
  // Mock HTTP client
  protected http = {
    get: <R>(url: string): Promise<R> => Promise.resolve({} as R),
    post: <R>(url: string, body: any): Promise<R> => Promise.resolve({} as R),
    put: <R>(url: string, body: any): Promise<R> => Promise.resolve({} as R),
    delete: <R>(url: string): Promise<R> => Promise.resolve({} as R)
  };
  
  async findAll(): Promise<ApiResponse<T[]>> {
    return this.http.get<ApiResponse<T[]>>(this.apiUrl);
  }
  
  async findById(id: K): Promise<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(`${this.apiUrl}/${id}`);
  }
  
  async create(entity: Omit<T, 'id'>): Promise<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(this.apiUrl, entity);
  }
  
  async update(id: K, entity: Partial<T>): Promise<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(`${this.apiUrl}/${id}`, entity);
  }
  
  async delete(id: K): Promise<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.apiUrl}/${id}`);
  }
}

// Concrete implementation
class UserService extends BaseService<User, number> {
  protected apiUrl = '/api/users';
  
  async findByEmail(email: string): Promise<ApiResponse<User | null>> {
    return this.http.get<ApiResponse<User | null>>(`${this.apiUrl}/by-email/${email}`);
  }
  
  async updateProfile(id: number, profile: Pick<User, 'name' | 'email'>): Promise<ApiResponse<User>> {
    return this.update(id, profile);
  }
}

/**
 * Generic Form Handler
 * Type-safe form handling
 */
interface FormField<T> {
  value: T;
  errors: string[];
  touched: boolean;
  dirty: boolean;
}

class FormHandler<T extends Record<string, any>> {
  private fields: { [K in keyof T]: FormField<T[K]> } = {} as any;
  
  constructor(initialValues: T) {
    Object.keys(initialValues).forEach(key => {
      this.fields[key as keyof T] = {
        value: initialValues[key as keyof T],
        errors: [],
        touched: false,
        dirty: false
      };
    });
  }
  
  setValue<K extends keyof T>(field: K, value: T[K]): void {
    this.fields[field] = {
      ...this.fields[field],
      value,
      dirty: true
    };
  }
  
  getValue<K extends keyof T>(field: K): T[K] {
    return this.fields[field].value;
  }
  
  getField<K extends keyof T>(field: K): FormField<T[K]> {
    return this.fields[field];
  }
  
  setTouched<K extends keyof T>(field: K): void {
    this.fields[field] = {
      ...this.fields[field],
      touched: true
    };
  }
  
  setErrors<K extends keyof T>(field: K, errors: string[]): void {
    this.fields[field] = {
      ...this.fields[field],
      errors
    };
  }
  
  isValid(): boolean {
    return Object.values(this.fields).every(field => field.errors.length === 0);
  }
  
  getValues(): T {
    const values = {} as T;
    Object.keys(this.fields).forEach(key => {
      values[key as keyof T] = this.fields[key as keyof T].value;
    });
    return values;
  }
  
  reset(values?: Partial<T>): void {
    Object.keys(this.fields).forEach(key => {
      const fieldKey = key as keyof T;
      this.fields[fieldKey] = {
        value: values?.[fieldKey] ?? this.fields[fieldKey].value,
        errors: [],
        touched: false,
        dirty: false
      };
    });
  }
}

// Usage
interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

const loginForm = new FormHandler<LoginForm>({
  email: '',
  password: '',
  rememberMe: false
});

loginForm.setValue('email', 'user@example.com');
loginForm.setErrors('password', ['Password is required']);

// ============================================================================
// ADVANCED GENERIC PATTERNS
// ============================================================================

/**
 * Generic Event Emitter
 * Type-safe event handling
 */
type EventMap = Record<string, any>;

class TypedEventEmitter<T extends EventMap> {
  private listeners: { [K in keyof T]?: Array<(data: T[K]) => void> } = {};
  
  on<K extends keyof T>(event: K, listener: (data: T[K]) => void): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    
    this.listeners[event]!.push(listener);
    
    // Return unsubscribe function
    return () => {
      const listeners = this.listeners[event];
      if (listeners) {
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }
  
  emit<K extends keyof T>(event: K, data: T[K]): void {
    const listeners = this.listeners[event];
    if (listeners) {
      listeners.forEach(listener => listener(data));
    }
  }
  
  off<K extends keyof T>(event: K): void {
    delete this.listeners[event];
  }
  
  removeAllListeners(): void {
    this.listeners = {};
  }
}

// Usage
interface AppEvents {
  userLogin: { userId: number; timestamp: Date };
  userLogout: { userId: number };
  dataUpdate: { entityType: string; entityId: string };
  error: { message: string; code: number };
}

const eventEmitter = new TypedEventEmitter<AppEvents>();

eventEmitter.on('userLogin', (data) => {
  console.log(`User ${data.userId} logged in at ${data.timestamp}`);
});

eventEmitter.emit('userLogin', { userId: 123, timestamp: new Date() });

/**
 * Generic State Manager
 * Type-safe state management
 */
type StateUpdater<T> = (currentState: T) => T;

class StateManager<T> {
  private state: T;
  private subscribers: Array<(state: T) => void> = [];
  
  constructor(initialState: T) {
    this.state = initialState;
  }
  
  getState(): T {
    return { ...this.state };
  }
  
  setState(updater: Partial<T> | StateUpdater<T>): void {
    if (typeof updater === 'function') {
      this.state = updater(this.state);
    } else {
      this.state = { ...this.state, ...updater };
    }
    
    this.notifySubscribers();
  }
  
  subscribe(callback: (state: T) => void): () => void {
    this.subscribers.push(callback);
    
    // Emit current state immediately
    callback(this.getState());
    
    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }
  
  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.getState()));
  }
}

// Usage
interface AppState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  theme: 'light' | 'dark';
}

const stateManager = new StateManager<AppState>({
  user: null,
  isLoading: false,
  error: null,
  theme: 'light'
});

// Type-safe state updates
stateManager.setState({ isLoading: true });
stateManager.setState(state => ({ ...state, user: { id: 1, name: "John", email: "john@example.com" } }));

/**
 * Interview Questions and Answers:
 * 
 * Q: What are generics in TypeScript?
 * A: Generics allow you to create reusable components that work with multiple types
 *    while maintaining type safety. They use type parameters (like <T>) to represent
 *    types that will be specified when the generic is used.
 * 
 * Q: What's the difference between T extends U and T = U?
 * A: T extends U is a constraint that limits T to types that extend U.
 *    T = U sets a default type for T when no type is provided.
 * 
 * Q: How do conditional types work?
 * A: Conditional types use the syntax T extends U ? X : Y to select types
 *    based on whether T extends U. They're useful for type transformations.
 * 
 * Q: What is the 'infer' keyword used for?
 * A: 'infer' is used in conditional types to extract and capture types
 *    from generic types, allowing you to work with those extracted types.
 * 
 * Q: How do you create a generic class in TypeScript?
 * A: Use class ClassName<T> { } syntax and use T throughout the class
 *    to represent the generic type parameter.
 */

export {
  identity,
  getFirstElement,
  pair,
  ApiResponse,
  Repository,
  UserRepository,
  SimpleObservable,
  Cache,
  updateEntity,
  getProperty,
  setProperty,
  BaseService,
  UserService,
  FormHandler,
  TypedEventEmitter,
  StateManager
};