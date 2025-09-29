/**
 * TypeScript Interfaces Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Basic and advanced interfaces
 * - Interface inheritance and composition
 * - Optional and readonly properties
 * - Index signatures
 * - Function interfaces
 * - Generic interfaces
 * - Angular-specific interface patterns
 */

// ============================================================================
// BASIC INTERFACES
// ============================================================================

/**
 * Basic User Interface
 * Demonstrates simple interface structure
 */
interface User {
  id: number;
  name: string;
  email: string;
  age?: number; // Optional property
  readonly createdAt: Date; // Readonly property
}

/**
 * Address Interface
 * Demonstrates nested object structure
 */
interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

/**
 * Contact Information Interface
 * Demonstrates optional properties and unions
 */
interface ContactInfo {
  phone?: string;
  email: string;
  preferredContact: 'email' | 'phone' | 'sms';
  socialMedia?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
}

// ============================================================================
// INTERFACE INHERITANCE
// ============================================================================

/**
 * Base Entity Interface
 * Common properties for all entities
 */
interface BaseEntity {
  id: string | number;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

/**
 * Auditable Interface
 * Adds audit trail properties
 */
interface Auditable {
  createdBy: string;
  updatedBy: string;
  deletedAt?: Date;
  deletedBy?: string;
}

/**
 * Extended User Interface
 * Demonstrates interface inheritance
 */
interface ExtendedUser extends BaseEntity, Auditable {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  address?: Address;
  contactInfo: ContactInfo;
  roles: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  preferences: UserPreferences;
}

/**
 * User Preferences Interface
 * Demonstrates nested interface composition
 */
interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    profileVisible: boolean;
    showEmail: boolean;
    showPhone: boolean;
  };
}

// ============================================================================
// FUNCTION INTERFACES
// ============================================================================

/**
 * Event Handler Interface
 * Demonstrates function type definitions
 */
interface EventHandler<T = any> {
  (event: T): void;
}

/**
 * Async Operation Interface
 * Demonstrates async function interfaces
 */
interface AsyncOperation<T, R> {
  (input: T): Promise<R>;
}

/**
 * Validator Interface
 * Demonstrates function interface with return type
 */
interface Validator<T> {
  (value: T): ValidationResult;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

/**
 * Callback Interfaces
 * Different callback patterns
 */
interface SuccessCallback<T> {
  (data: T): void;
}

interface ErrorCallback {
  (error: Error): void;
}

interface ProgressCallback {
  (progress: number, message?: string): void;
}

// ============================================================================
// GENERIC INTERFACES
// ============================================================================

/**
 * API Response Interface
 * Generic response wrapper
 */
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
  meta?: ResponseMeta;
}

interface ResponseMeta {
  timestamp: Date;
  requestId: string;
  version: string;
  pagination?: PaginationMeta;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Repository Interface
 * Generic CRUD operations
 */
interface Repository<T, K = string> {
  findById(id: K): Promise<T | null>;
  findAll(options?: QueryOptions): Promise<T[]>;
  create(entity: CreateInput<T>): Promise<T>;
  update(id: K, updates: UpdateInput<T>): Promise<T>;
  delete(id: K): Promise<boolean>;
  count(filter?: FilterOptions<T>): Promise<number>;
}

/**
 * Query Options Interface
 * Demonstrates complex generic constraints
 */
interface QueryOptions {
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  include?: string[];
  filter?: Record<string, any>;
}

/**
 * Utility Types for Repository
 */
type CreateInput<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'version'>;
type UpdateInput<T> = Partial<Omit<T, 'id' | 'createdAt'>>;
type FilterOptions<T> = Partial<T>;

// ============================================================================
// INDEX SIGNATURES
// ============================================================================

/**
 * Configuration Interface
 * Demonstrates index signatures
 */
interface Configuration {
  [key: string]: string | number | boolean | Configuration;
  
  // Known properties
  appName: string;
  version: string;
  debug: boolean;
  port: number;
}

/**
 * Dynamic Properties Interface
 * Flexible property access
 */
interface DynamicObject {
  [key: string]: any;
  [key: number]: any;
}

/**
 * Localization Interface
 * String-based key access
 */
interface Localization {
  [locale: string]: {
    [key: string]: string;
  };
}

/**
 * Cache Interface
 * Generic cache with string keys
 */
interface Cache<T> {
  [key: string]: CacheEntry<T>;
}

interface CacheEntry<T> {
  value: T;
  timestamp: number;
  ttl?: number;
}

// ============================================================================
// ANGULAR-SPECIFIC INTERFACES
// ============================================================================

/**
 * Component Interface
 * Angular component structure
 */
interface AngularComponent {
  ngOnInit?(): void;
  ngOnDestroy?(): void;
  ngOnChanges?(changes: SimpleChanges): void;
  ngAfterViewInit?(): void;
  ngAfterContentInit?(): void;
}

/**
 * Simple Changes Interface
 * Angular change detection
 */
interface SimpleChanges {
  [propName: string]: SimpleChange;
}

interface SimpleChange {
  previousValue: any;
  currentValue: any;
  firstChange: boolean;
}

/**
 * Injectable Service Interface
 * Service structure
 */
interface InjectableService {
  readonly providedIn?: 'root' | 'platform' | 'any' | null;
}

/**
 * HTTP Interceptor Interface
 * HTTP request/response interception
 */
interface HttpInterceptor {
  intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent>;
}

interface HttpRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: any;
}

interface HttpHandler {
  handle(req: HttpRequest): Observable<HttpEvent>;
}

interface HttpEvent {
  type: 'request' | 'response' | 'error';
  data?: any;
}

// Mock Observable for demonstration
interface Observable<T> {
  subscribe(observer: Observer<T>): Subscription;
  pipe(...operators: any[]): Observable<any>;
}

interface Observer<T> {
  next?(value: T): void;
  error?(error: any): void;
  complete?(): void;
}

interface Subscription {
  unsubscribe(): void;
}

/**
 * Form Control Interface
 * Angular reactive forms
 */
interface FormControl<T = any> {
  value: T;
  valid: boolean;
  invalid: boolean;
  errors: ValidationErrors | null;
  touched: boolean;
  dirty: boolean;
  setValue(value: T): void;
  patchValue(value: Partial<T>): void;
  reset(value?: T): void;
  markAsTouched(): void;
  markAsDirty(): void;
}

interface ValidationErrors {
  [key: string]: any;
}

/**
 * Router Interface
 * Angular routing
 */
interface Router {
  navigate(commands: any[], extras?: NavigationExtras): Promise<boolean>;
  navigateByUrl(url: string): Promise<boolean>;
  createUrlTree(commands: any[]): UrlTree;
}

interface NavigationExtras {
  relativeTo?: ActivatedRoute;
  queryParams?: Record<string, any>;
  fragment?: string;
  preserveQueryParams?: boolean;
  queryParamsHandling?: 'merge' | 'preserve' | '';
}

interface ActivatedRoute {
  params: Observable<Record<string, any>>;
  queryParams: Observable<Record<string, any>>;
  fragment: Observable<string>;
  data: Observable<any>;
}

interface UrlTree {
  toString(): string;
}

// ============================================================================
// ADVANCED INTERFACE PATTERNS
// ============================================================================

/**
 * Conditional Interface
 * Interface that changes based on conditions
 */
interface ConditionalConfig<T extends 'development' | 'production'> {
  environment: T;
  apiUrl: string;
  debug: T extends 'development' ? true : false;
  logging: T extends 'development' ? 'verbose' : 'error';
}

/**
 * Mapped Types Interface
 * Transform existing interfaces
 */
type ReadonlyUser = Readonly<User>;
type PartialUser = Partial<User>;
type RequiredUser = Required<User>;
type UserKeys = keyof User;
type UserEmail = Pick<User, 'email'>;
type UserWithoutId = Omit<User, 'id'>;

/**
 * Template Literal Types
 * String manipulation at type level
 */
interface EventMap {
  click: MouseEvent;
  keydown: KeyboardEvent;
  change: Event;
}

type EventNames = keyof EventMap;
type EventHandlerNames = `on${Capitalize<EventNames>}`;

/**
 * Recursive Interface
 * Self-referencing structure
 */
interface TreeNode<T> {
  value: T;
  children?: TreeNode<T>[];
  parent?: TreeNode<T>;
}

interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  url?: string;
  children?: MenuItem[];
  permissions?: string[];
}

// ============================================================================
// INTERFACE IMPLEMENTATIONS
// ============================================================================

/**
 * User Service Implementation
 * Demonstrates interface implementation
 */
class UserService implements Repository<ExtendedUser, string> {
  private users: ExtendedUser[] = [];
  
  async findById(id: string): Promise<ExtendedUser | null> {
    return this.users.find(user => user.id === id) || null;
  }
  
  async findAll(options?: QueryOptions): Promise<ExtendedUser[]> {
    let result = [...this.users];
    
    if (options?.filter) {
      result = result.filter(user => this.matchesFilter(user, options.filter!));
    }
    
    if (options?.sortBy) {
      result.sort((a, b) => this.compareValues(
        this.getNestedValue(a, options.sortBy!),
        this.getNestedValue(b, options.sortBy!),
        options.sortOrder || 'asc'
      ));
    }
    
    if (options?.offset) {
      result = result.slice(options.offset);
    }
    
    if (options?.limit) {
      result = result.slice(0, options.limit);
    }
    
    return result;
  }
  
  async create(userData: CreateInput<ExtendedUser>): Promise<ExtendedUser> {
    const now = new Date();
    const user: ExtendedUser = {
      id: this.generateId(),
      ...userData,
      createdAt: now,
      updatedAt: now,
      version: 1
    };
    
    this.users.push(user);
    return user;
  }
  
  async update(id: string, updates: UpdateInput<ExtendedUser>): Promise<ExtendedUser> {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    const user = this.users[userIndex];
    this.users[userIndex] = {
      ...user,
      ...updates,
      updatedAt: new Date(),
      version: user.version + 1
    };
    
    return this.users[userIndex];
  }
  
  async delete(id: string): Promise<boolean> {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return false;
    }
    
    this.users.splice(userIndex, 1);
    return true;
  }
  
  async count(filter?: FilterOptions<ExtendedUser>): Promise<number> {
    if (!filter) {
      return this.users.length;
    }
    
    return this.users.filter(user => this.matchesFilter(user, filter)).length;
  }
  
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
  
  private matchesFilter(user: ExtendedUser, filter: Record<string, any>): boolean {
    return Object.entries(filter).every(([key, value]) => {
      const userValue = this.getNestedValue(user, key);
      return userValue === value;
    });
  }
  
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }
  
  private compareValues(a: any, b: any, order: 'asc' | 'desc'): number {
    if (a < b) return order === 'asc' ? -1 : 1;
    if (a > b) return order === 'asc' ? 1 : -1;
    return 0;
  }
}

/**
 * Configuration Manager
 * Demonstrates index signature usage
 */
class ConfigurationManager {
  [key: string]: string | number | boolean | Configuration | Function | any;
  
  appName: string = 'Angular App';
  version: string = '1.0.0';
  debug: boolean = false;
  port: number = 4200;
  
  constructor(config: Partial<Configuration> = {}) {
    Object.assign(this, config);
  }
  
  get(key: string): any {
    return this[key];
  }
  
  set(key: string, value: any): void {
    this[key] = value;
  }
  
  has(key: string): boolean {
    return key in this;
  }
  
  getAll(): Record<string, any> {
    const result: Record<string, any> = {};
    for (const key in this) {
      if (this.hasOwnProperty(key) && typeof this[key] !== 'function') {
        result[key] = this[key];
      }
    }
    return result;
  }
}

/**
 * Event Emitter Implementation
 * Demonstrates function interface usage
 */
class EventEmitter<T = any> {
  private listeners: EventHandler<T>[] = [];
  
  subscribe(handler: EventHandler<T>): () => void {
    this.listeners.push(handler);
    
    return () => {
      const index = this.listeners.indexOf(handler);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }
  
  emit(event: T): void {
    this.listeners.forEach(handler => handler(event));
  }
  
  removeAllListeners(): void {
    this.listeners = [];
  }
}

/**
 * Validation Service
 * Demonstrates validator interface usage
 */
class ValidationService {
  private validators: Map<string, Validator<any>> = new Map();
  
  registerValidator<T>(name: string, validator: Validator<T>): void {
    this.validators.set(name, validator);
  }
  
  validate<T>(name: string, value: T): ValidationResult {
    const validator = this.validators.get(name);
    if (!validator) {
      return {
        isValid: false,
        errors: [`Validator '${name}' not found`]
      };
    }
    
    return validator(value);
  }
  
  // Built-in validators
  static emailValidator: Validator<string> = (value: string): ValidationResult => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(value);
    
    return {
      isValid,
      errors: isValid ? [] : ['Invalid email format']
    };
  };
  
  static requiredValidator: Validator<any> = (value: any): ValidationResult => {
    const isValid = value !== null && value !== undefined && value !== '';
    
    return {
      isValid,
      errors: isValid ? [] : ['This field is required']
    };
  };
  
  static minLengthValidator(minLength: number): Validator<string> {
    return (value: string): ValidationResult => {
      const isValid = value && value.length >= minLength;
      
      return {
        isValid: isValid as boolean,
        errors: isValid ? [] : [`Minimum length is ${minLength} characters`]
      };
    };
  }
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Example usage of interfaces
 */
export class InterfaceExamples {
  static demonstrateInterfaces(): void {
    console.log('=== Interface Examples ===');
    
    // Basic interface usage
    const user: User = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      age: 30,
      createdAt: new Date()
    };
    
    console.log('Basic user:', user);
    
    // Extended interface usage
    const extendedUser: ExtendedUser = {
      id: '1',
      username: 'johndoe',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
      roles: ['user', 'admin'],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      createdBy: 'system',
      updatedBy: 'system',
      contactInfo: {
        email: 'john@example.com',
        preferredContact: 'email'
      },
      preferences: {
        theme: 'dark',
        language: 'en',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: false,
          sms: false
        },
        privacy: {
          profileVisible: true,
          showEmail: false,
          showPhone: false
        }
      }
    };
    
    console.log('Extended user:', extendedUser);
    
    // Repository usage
    const userService = new UserService();
    userService.create({
      username: 'janedoe',
      email: 'jane@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      roles: ['user'],
      isActive: true,
      createdBy: 'admin',
      updatedBy: 'admin',
      contactInfo: {
        email: 'jane@example.com',
        preferredContact: 'email'
      },
      preferences: {
        theme: 'light',
        language: 'en',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: true,
          sms: false
        },
        privacy: {
          profileVisible: true,
          showEmail: true,
          showPhone: false
        }
      }
    }).then(createdUser => {
      console.log('Created user:', createdUser);
    });
    
    // Configuration usage
    const config = new ConfigurationManager({
      appName: 'My Angular App',
      debug: true
    });
    
    // Add custom setting separately to avoid type issues
    config.set('customSetting', 'custom value');
    
    console.log('Configuration:', config.getAll());
    
    // Event emitter usage
    const eventEmitter = new EventEmitter<{ message: string; timestamp: Date }>();
    
    const unsubscribe = eventEmitter.subscribe((event) => {
      console.log('Event received:', event);
    });
    
    eventEmitter.emit({
      message: 'Hello World',
      timestamp: new Date()
    });
    
    unsubscribe();
    
    // Validation usage
    const validationService = new ValidationService();
    validationService.registerValidator('email', ValidationService.emailValidator);
    validationService.registerValidator('required', ValidationService.requiredValidator);
    validationService.registerValidator('minLength', ValidationService.minLengthValidator(3));
    
    const emailValidation = validationService.validate('email', 'test@example.com');
    const requiredValidation = validationService.validate('required', '');
    
    console.log('Email validation:', emailValidation);
    console.log('Required validation:', requiredValidation);
  }
}

/**
 * Interview Questions and Answers:
 * 
 * Q: What's the difference between interfaces and types in TypeScript?
 * A: Interfaces are primarily for object shapes and can be extended/merged.
 *    Types are more flexible and can represent unions, primitives, and computed types.
 *    Interfaces are better for object-oriented patterns, types for functional patterns.
 * 
 * Q: Can interfaces have optional properties?
 * A: Yes, using the ? syntax: property?: type. Optional properties may be undefined.
 * 
 * Q: What are index signatures in interfaces?
 * A: Index signatures allow interfaces to describe objects with unknown property names
 *    but known value types: [key: string]: valueType.
 * 
 * Q: How do you extend interfaces?
 * A: Use the extends keyword: interface Child extends Parent { ... }
 *    You can extend multiple interfaces: interface Child extends Parent1, Parent2 { ... }
 * 
 * Q: What are generic interfaces?
 * A: Interfaces that use type parameters to work with multiple types while maintaining
 *    type safety: interface Container<T> { value: T; }
 */

export {
  User,
  ExtendedUser,
  Address,
  ContactInfo,
  UserPreferences,
  ApiResponse,
  Repository,
  Configuration,
  EventHandler,
  Validator,
  ValidationResult,
  UserService,
  ConfigurationManager,
  EventEmitter,
  ValidationService
};