/**
 * TypeScript Decorators Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Class decorators
 * - Method decorators
 * - Property decorators
 * - Parameter decorators
 * - Decorator factories
 * - Angular-specific decorator patterns
 * - Custom decorator implementations
 */

// ============================================================================
// DECORATOR TYPES AND INTERFACES
// ============================================================================

// Mock Angular decorator interfaces for demonstration
interface ComponentConfig {
  selector: string;
  template?: string;
  templateUrl?: string;
  styleUrls?: string[];
  providers?: any[];
}

interface InjectableConfig {
  providedIn?: 'root' | 'platform' | 'any' | null;
}

interface DirectiveConfig {
  selector: string;
  inputs?: string[];
  outputs?: string[];
}

// ============================================================================
// CLASS DECORATORS
// ============================================================================

/**
 * Component Decorator (Angular-style)
 * Demonstrates class decorator with configuration
 */
function Component(config: ComponentConfig): ClassDecorator {
  return function (constructor: any) {
    // Add metadata to the class
    constructor.componentConfig = config;
    
    // Add component-specific methods
    constructor.prototype.ngOnInit = constructor.prototype.ngOnInit || function() {
      console.log(`Component ${config.selector} initialized`);
    };
    
    constructor.prototype.ngOnDestroy = constructor.prototype.ngOnDestroy || function() {
      console.log(`Component ${config.selector} destroyed`);
    };
    
    return constructor;
  };
}

/**
 * Injectable Decorator (Angular-style)
 * Demonstrates service registration
 */
function Injectable(config: InjectableConfig = {}): ClassDecorator {
  return function (constructor: any) {
    constructor.injectableConfig = config;
    constructor.providedIn = config.providedIn || null;
    
    // Add singleton pattern for root services
    if (config.providedIn === 'root') {
      let instance: any;
      const originalConstructor = constructor;
      
      return class extends originalConstructor {
        constructor(...args: any[]) {
          if (!instance) {
            super(...args);
            instance = this;
          }
          return instance;
        }
      };
    }
    
    return constructor;
  };
}

/**
 * Sealed Decorator
 * Prevents extension and modification of the class
 */
function Sealed(constructor: any) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
  return constructor;
}

/**
 * Timestamped Decorator
 * Adds timestamp functionality to classes
 */
function Timestamped(constructor: any) {
  return class extends constructor {
    createdAt: Date = new Date();
    
    constructor(...args: any[]) {
      super(...args);
      console.log(`${(constructor as any).name} created at ${this.createdAt.toISOString()}`);
    }
  };
}

// ============================================================================
// METHOD DECORATORS
// ============================================================================

/**
 * Log Decorator
 * Logs method calls with parameters and results
 */
function Log(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
  if (descriptor) {
    const method = descriptor.value;
    
    descriptor.value = function(...args: any[]) {
      console.log(`Calling ${propertyName} with arguments:`, args);
      
      const start = performance.now();
      const result = method.apply(this, args);
      const end = performance.now();
      
      console.log(`${propertyName} completed in ${end - start}ms with result:`, result);
      return result;
    };
  }
}

/**
 * Async Log Decorator
 * Handles async method logging
 */
function AsyncLog(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
  if (descriptor) {
    const method = descriptor.value;
    
    descriptor.value = function(...args: any[]) {
      console.log(`Calling async ${propertyName} with arguments:`, args);
      
      const start = performance.now();
      try {
        const result = method.apply(this, args);
        const end = performance.now();
        console.log(`${propertyName} completed in ${end - start}ms with result:`, result);
        return result;
      } catch (error: any) {
        const end = performance.now();
        console.error(`${propertyName} failed in ${end - start}ms with error:`, error);
        throw error;
      }
    };
  }
}

/**
 * Cache Decorator
 * Caches method results based on arguments
 */
function Cache(ttl: number = 60000) { // TTL in milliseconds
  return function(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
    if (descriptor) {
      const method = descriptor.value;
      const cache: { [key: string]: { result: any; timestamp: number } } = {};
      
      descriptor.value = function(...args: any[]) {
        const key = JSON.stringify(args);
        const cached = cache[key];
        
        if (cached && Date.now() - cached.timestamp < ttl) {
          console.log(`Cache hit for ${propertyName} with key:`, key);
          return cached.result;
        }
        
        const result = method.apply(this, args);
        cache[key] = { result, timestamp: Date.now() };
        console.log(`Cache miss for ${propertyName}, result cached with key:`, key);
        
        return result;
      };
    }
  };
}

/**
 * Retry Decorator
 * Retries failed method calls
 */
function Retry(maxAttempts: number = 3, delay: number = 1000) {
  return function(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
    if (descriptor) {
      const method = descriptor.value;
      
      descriptor.value = function(...args: any[]) {
        let lastError: any;
        
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            return method.apply(this, args);
          } catch (error: any) {
            lastError = error;
            console.log(`${propertyName} attempt ${attempt} failed:`, error);
            
            if (attempt < maxAttempts) {
              console.log(`Retrying in ${delay}ms...`);
              setTimeout(() => {}, delay);
            }
          }
        }
        
        throw lastError;
      };
    }
  };
}

/**
 * Debounce Decorator
 * Debounces method calls
 */
function Debounce(delay: number = 300) {
  return function(target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    let timeoutId: any;
    
    descriptor.value = function(...args: any[]) {
      clearTimeout(timeoutId);
      
      timeoutId = setTimeout(() => {
        method.apply(this, args);
      }, delay);
    };
    
    return descriptor;
  };
}

/**
 * Throttle Decorator
 * Throttles method calls
 */
function Throttle(delay: number = 300) {
  return function(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
    if (descriptor) {
      const method = descriptor.value;
      let lastCallTime = 0;
      
      descriptor.value = function(...args: any[]) {
        const now = Date.now();
        
        if (now - lastCallTime >= delay) {
          lastCallTime = now;
          return method.apply(this, args);
        }
      };
    }
  };
}

// ============================================================================
// PROPERTY DECORATORS
// ============================================================================

/**
 * Input Decorator (Angular-style)
 * Marks property as component input
 */
function Input(alias?: string): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    if (!target.constructor.inputs) {
      target.constructor.inputs = [];
    }
    
    const inputName = alias || String(propertyKey);
    target.constructor.inputs.push(inputName);
    
    // Store metadata
    if (!target.constructor.inputMetadata) {
      target.constructor.inputMetadata = {};
    }
    target.constructor.inputMetadata[String(propertyKey)] = { alias: inputName };
  };
}

/**
 * Output Decorator (Angular-style)
 * Marks property as component output
 */
function Output(alias?: string): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    if (!target.constructor.outputs) {
      target.constructor.outputs = [];
    }
    
    const outputName = alias || String(propertyKey);
    target.constructor.outputs.push(outputName);
    
    // Store metadata
    if (!target.constructor.outputMetadata) {
      target.constructor.outputMetadata = {};
    }
    target.constructor.outputMetadata[String(propertyKey)] = { alias: outputName };
  };
}

/**
 * Observable Property Decorator
 * Makes property observable with change notifications
 */
function Observable(target: any, propertyKey: string | symbol) {
  const key = String(propertyKey);
  const privateKey = `_${key}`;
  const changeKey = `${key}Change`;
  
  // Create private property to store value
  target[privateKey] = undefined;
  
  // Create change event emitter
  if (!target[changeKey]) {
    target[changeKey] = {
      emit: (value: any) => console.log(`${key} changed to:`, value),
      subscribe: (callback: (value: any) => void) => {
        // Simple subscription mechanism
        return { unsubscribe: () => {} };
      }
    };
  }
  
  // Define getter and setter
  Object.defineProperty(target, propertyKey, {
    get: function() {
      return this[privateKey];
    },
    set: function(value: any) {
      const oldValue = this[privateKey];
      this[privateKey] = value;
      
      if (oldValue !== value) {
        this[changeKey].emit(value);
      }
    },
    enumerable: true,
    configurable: true
  });
}

/**
 * Property decorator for validation
 */
function ValidateProperty(validator: (value: any) => boolean, message?: string): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    const key = String(propertyKey);
    
    // Store validation metadata
    if (!target.constructor.validationRules) {
      target.constructor.validationRules = {};
    }
    target.constructor.validationRules[key] = { validator, message };
  };
}

/**
 * Validate Decorator
 * Adds validation to property setters
 */
function Validate(validator: (value: any) => boolean, errorMessage: string = 'Invalid value'): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    const key = String(propertyKey);
    const privateKey = `_${key}`;
    
    Object.defineProperty(target, propertyKey, {
      get: function() {
        return this[privateKey];
      },
      set: function(value: any) {
        if (!validator(value)) {
          throw new Error(`${errorMessage} for property ${key}: ${value}`);
        }
        this[privateKey] = value;
      },
      enumerable: true,
      configurable: true
    });
  };
}

/**
 * Property decorator for read-only properties
 */
function ReadOnlyProperty(): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    // Just store metadata for read-only properties
    if (!target.constructor.readOnlyProperties) {
      target.constructor.readOnlyProperties = [];
    }
    target.constructor.readOnlyProperties.push(String(propertyKey));
  };
}

/**
 * ReadOnly Decorator
 * Makes property read-only after first assignment
 */
function ReadOnly(target: any, propertyKey: string | symbol) {
  const key = String(propertyKey);
  const privateKey = `_${key}`;
  const setKey = `_${key}Set`;
  
  Object.defineProperty(target, propertyKey, {
    get: function() {
      return this[privateKey];
    },
    set: function(value: any) {
      if (this[setKey]) {
        throw new Error(`Property ${key} is read-only and cannot be modified`);
      }
      this[privateKey] = value;
      this[setKey] = true;
    },
    enumerable: true,
    configurable: true
  });
}

/**
 * ViewChild decorator for template references
 */
function ViewChildRef(selector: any): PropertyDecorator {
  return function(target: any, propertyKey: string | symbol) {
    if (!target.constructor.viewChildren) {
      target.constructor.viewChildren = {};
    }
    target.constructor.viewChildren[String(propertyKey)] = selector;
  };
}

/**
 * HostListener decorator for DOM events
 */
function HostListenerEvent(eventName: string, args: string[] = []): MethodDecorator {
  return function(target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    if (!target.constructor.hostListeners) {
      target.constructor.hostListeners = {};
    }
    target.constructor.hostListeners[String(propertyKey)] = { eventName, args };
    return descriptor;
  };
}

// ============================================================================
// PARAMETER DECORATORS
// ============================================================================

/**
 * Inject Decorator (Angular-style)
 * Marks parameter for dependency injection
 */
function Inject(token: any) {
  return function(target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    if (!target.injectTokens) {
      target.injectTokens = [];
    }
    target.injectTokens[parameterIndex] = token;
  };
}

/**
 * Optional Decorator
 * Marks parameter as optional for injection
 */
function Optional(target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
  if (!target.optionalParams) {
    target.optionalParams = [];
  }
  target.optionalParams[parameterIndex] = true;
}

/**
 * Validate Parameter Decorator
 * Validates method parameters
 */
function ValidateParam(validator: (value: any) => boolean, errorMessage: string = 'Invalid parameter') {
  return function(target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    const method = target[propertyKey as string];
    
    target[propertyKey as string] = function(...args: any[]) {
      const value = args[parameterIndex];
      
      if (!validator(value)) {
        throw new Error(`${errorMessage} at parameter ${parameterIndex}: ${value}`);
      }
      
      return method.apply(this, args);
    };
  };
}

// ============================================================================
// EXAMPLE CLASSES USING DECORATORS
// ============================================================================

/**
 * User Service Example
 * Demonstrates service with various decorators
 */
@Injectable({ providedIn: 'root' })
// @Timestamped
class UserService {
  private users: any[] = [];
  
  @Cache(30000) // Cache for 30 seconds
  @Log
  getUsers(): any[] {
    // Simulate API call with setTimeout
    setTimeout(function() {
      console.log('Simulated API call completed');
    }, 100);
    return this.users.slice(); // Return copy of users array
  }
  
  @AsyncLog
  @Retry(3, 1000)
  createUser(userData: any): any {
    // Simulate potential failure
    if (Math.random() < 0.3) {
      throw new Error('Random API failure');
    }
    
    const user = { id: Date.now(), ...userData };
    this.users.push(user);
    return user;
  }
  
  @Debounce(500)
  searchUsers(query: string): void {
    console.log('Searching users with query:', query);
    // Actual search implementation would go here
  }
  
  @Throttle(1000)
  updateUserStats(): void {
    console.log('Updating user statistics');
    // Stats update implementation
  }
}

/**
 * User Component Example
 * Demonstrates component with input/output decorators
 */
@Component({
  selector: 'app-user',
  template: `
    <div class="user-component">
      <h3>{{ user?.name }}</h3>
      <p>{{ user?.email }}</p>
      <button (click)="onEdit()">Edit</button>
    </div>
  `,
  styleUrls: ['./user.component.css']
})
class UserComponent {
  @Input() user: any;
  @Input('userId') id: number = 0;
  
  @Output() userEdit = {
    emit: (user: any) => console.log('User edit event:', user)
  };
  
  @Observable
  selectedUser: any;
  
  @ReadOnly
  componentId: string = `user-${Math.random()}`;
  
  constructor(
    @Inject('UserService') private userService: UserService,
    @Optional @Inject('Logger') private logger?: any
  ) {}
  
  onEdit(): void {
    this.userEdit.emit(this.user);
  }
}

/**
 * Data Model Example
 * Demonstrates property validation decorators
 */
class User {
  @Validate((value: string) => !!(value && value.length > 0), 'Name is required')
  name: string = '';
  
  @Validate((value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Invalid email format')
  email: string = '';
  
  @Validate((value: number) => value >= 0 && value <= 120, 'Age must be between 0 and 120')
  age: number = 0;
  
  @ReadOnly
  id: string = Math.random().toString(36);
  
  @Observable
  status: 'active' | 'inactive' = 'active';
  
  constructor(name: string, email: string, age: number) {
    this.name = name;
    this.email = email;
    this.age = age;
  }
}

/**
 * API Client Example
 * Demonstrates method decorators for HTTP operations
 */
@Injectable()
class ApiClient {
  private baseUrl = 'https://api.example.com';
  
  @Log
  @Cache(60000) // Cache for 1 minute
  get(endpoint: string): any {
    console.log(`GET ${this.baseUrl}${endpoint}`);
    // Simulate HTTP request with setTimeout
    setTimeout(function() {
      console.log('GET request completed');
    }, 200);
    return { data: 'mock data' };
  }
  
  @AsyncLog
  @Retry(3, 2000)
  post(
    endpoint: string,
    @ValidateParam((data) => data !== null && data !== undefined, 'Request body is required')
    data: any
  ): any {
    console.log(`POST ${this.baseUrl}${endpoint}`, data);
    
    // Simulate potential failure
    if (Math.random() < 0.2) {
      throw new Error('Network error');
    }
    
    return { success: true, data };
  }
  
  @Throttle(2000) // Throttle to prevent spam
  delete(endpoint: string): any {
    console.log(`DELETE ${this.baseUrl}${endpoint}`);
    return { success: true };
  }
}

// ============================================================================
// ADVANCED DECORATOR PATTERNS
// ============================================================================

/**
 * Mixin Decorator
 * Applies mixins to classes
 */
function Mixin(...mixins: any[]) {
  return function<T extends { new(...args: any[]): {} }>(constructor: T) {
    mixins.forEach(mixin => {
      Object.getOwnPropertyNames(mixin.prototype).forEach(name => {
        if (name !== 'constructor') {
          constructor.prototype[name] = mixin.prototype[name];
        }
      });
    });
    return constructor;
  };
}

// Mixin classes
class Loggable {
 private log(message: string): void {
    console.log(`[${(this.constructor as any).name}] ${message}`);
  }
}

class Timestampable {
  getTimestamp(): string {
    return new Date().toISOString();
  }
}

/**
 * Metadata Decorator
 * Stores metadata on classes
 */
function Metadata(key: string, value: any) {
  return function(target: any) {
    if (!target.metadata) {
      target.metadata = {};
    }
    target.metadata[key] = value;
    return target;
  };
}

/**
 * Example class using advanced decorators
 */
@Mixin(Loggable, Timestampable)
@Metadata('version', '1.0.0')
@Metadata('author', 'Angular Developer')
@Sealed
class AdvancedService {
  private data: any[] = [];
  
  @Log
  addData(item: any): void {
    this.data.push(item);
    (this as any).log(`Added item: ${JSON.stringify(item)}`);
  }
  
  @Cache(10000)
  getData(): any[] {
    return [...this.data];
  }
}

// ============================================================================
// DECORATOR COMPOSITION
// ============================================================================

/**
 * Compose multiple decorators into one
 */
function ApiMethod(cacheTtl: number = 30000, retryAttempts: number = 3) {
  return function(target: any, propertyName: string, descriptor?: PropertyDescriptor): any {
    if (descriptor) {
      // Apply multiple decorators in sequence
      Log(target, propertyName, descriptor);
      AsyncLog(target, propertyName, descriptor);
      Cache(cacheTtl)(target, propertyName, descriptor);
      Retry(retryAttempts, 1000)(target, propertyName, descriptor);
    }
  };
}

/**
 * Example using composed decorator
 */
class ComposedApiService {
  @ApiMethod(60000, 5) // Cache for 1 minute, retry 5 times
  fetchUserData(userId: number): any {
    // Simulate API call that might fail
    if (Math.random() < 0.4) {
      throw new Error('API temporarily unavailable');
    }
    
    return {
      id: userId,
      name: `User ${userId}`,
      email: `user${userId}@example.com`
    };
  }
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Demonstration of decorator usage
 */
export class DecoratorExamples {
  static demonstrateDecorators(): void {
    console.log('=== Decorator Examples ===');
    
    // Service with decorators
    const userService = new UserService();
    console.log('UserService created at:', (userService as any).createdAt);
    
    // Method decorators in action
    userService.getUsers(); // Will be logged and cached
    userService.getUsers(); // Will hit cache
    
    try {
      userService.createUser({ name: 'John', email: 'john@example.com' });
    } catch (error: any) {
      console.log('Create user failed, but will retry');
    }
    
    // Debounced search
    userService.searchUsers('john');
    userService.searchUsers('jane'); // Will debounce previous call
    
    // Property decorators
    const user = new User('John Doe', 'john@example.com', 30);
    console.log('User created with ID:', user.id);
    
    try {
      user.name = ''; // Will throw validation error
    } catch (error: any) {
      console.log('Validation error:', error.message);
    }
    
    // Observable property
    user.status = 'inactive'; // Will emit change event
    
    // API client with decorators
    const apiClient = new ApiClient();
    apiClient.get('/users'); // Will be logged and cached
    apiClient.post('/users', { name: 'New User' }); // Will retry on failure
    
    // Advanced service with mixins
    const advancedService = new AdvancedService();
    advancedService.addData({ id: 1, name: 'Test' });
    console.log('Service metadata:', (AdvancedService as any).metadata);
    
    // Composed decorator example
    const composedService = new ComposedApiService();
    try {
      const userData = composedService.fetchUserData(123);
      console.log('Fetched user data:', userData);
    } catch (error: any) {
      console.log('Failed to fetch user data after retries');
    }
  }
}

/**
 * Interview Questions and Answers:
 * 
 * Q: What are decorators in TypeScript?
 * A: Decorators are a design pattern that allows you to add metadata and modify
 *    classes, methods, properties, and parameters at design time. They use the
 *    @decorator syntax and are heavily used in Angular.
 * 
 * Q: What are the different types of decorators?
 * A: Class decorators, method decorators, property decorators, and parameter decorators.
 *    Each type receives different parameters and can modify different aspects.
 * 
 * Q: How do decorator factories work?
 * A: Decorator factories are functions that return decorators. They allow you to
 *    pass configuration parameters to decorators, like @Component({...}).
 * 
 * Q: What's the execution order of multiple decorators?
 * A: Decorators are applied bottom-up (closest to the declaration first) for
 *    evaluation, but top-down for execution.
 * 
 * Q: How are decorators used in Angular?
 * A: Angular uses decorators extensively: @Component, @Injectable, @Input, @Output,
 *    @ViewChild, @HostListener, etc. They provide metadata for dependency injection,
 *    component configuration, and more.
 */

export {
  Component,
  Injectable,
  Input,
  Output,
  Log,
  Cache,
  Retry,
  Debounce,
  Throttle,
  Observable,
  Validate,
  ReadOnly,
  Inject,
  Optional,
  UserService,
  UserComponent,
  User,
  ApiClient,
  AdvancedService
};