// Generic Data Service - Angular Interview Example
// Demonstrates: Generic services, advanced DI patterns, service composition, caching

// Mock Promise for ES5 compatibility
declare global {
  interface Promise<T> {
    then<TResult1 = T, TResult2 = never>(
      onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
      onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null
    ): Promise<TResult1 | TResult2>;
    catch<TResult = never>(
      onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null
    ): Promise<T | TResult>;
  }
  
  interface PromiseConstructor {
    new <T>(executor: (resolve: (value?: T | PromiseLike<T>) => void, reject: (reason?: any) => void) => void): Promise<T>;
    resolve<T>(value?: T | PromiseLike<T>): Promise<T>;
    reject<T = never>(reason?: any): Promise<T>;
  }
  
  var Promise: PromiseConstructor;
}

// ES5 Array polyfills
interface Array<T> {
  find(predicate: (value: T, index: number, obj: T[]) => boolean, thisArg?: any): T | undefined;
  findIndex(predicate: (value: T, index: number, obj: T[]) => boolean, thisArg?: any): number;
}

interface String {
  includes(searchString: string, position?: number): boolean;
}

interface ArrayConstructor {
  from<T>(arrayLike: ArrayLike<T>): T[];
}

// Mock Map for ES5 compatibility
interface Map<K, V> {
  clear(): void;
  delete(key: K): boolean;
  get(key: K): V | undefined;
  has(key: K): boolean;
  set(key: K, value: V): this;
  readonly size: number;
  keys(): { next(): { value: K; done: boolean } };
  values(): { next(): { value: V; done: boolean } };
  entries(): { next(): { value: [K, V]; done: boolean } };
}

interface MapConstructor {
  new <K, V>(): Map<K, V>;
}

declare var Map: MapConstructor;

interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize: number;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  key: string;
}

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: Date;
}

interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Abstract base service for common functionality
abstract class BaseDataService<T> {
  protected cache = new Map<string, CacheEntry<T>>();
  protected cacheConfig: CacheConfig = {
    ttl: 5 * 60 * 1000, // 5 minutes
    maxSize: 100
  };

  constructor(
    protected httpClient?: any, // HttpClient would be injected
    protected logger?: any      // Logger service would be injected
  ) {}

  // Abstract methods to be implemented by concrete services
  abstract getEndpoint(): string;
  abstract validateItem(item: T): { valid: boolean; errors: string[] };

  // Cache management
  protected getCacheKey(operation: string, params?: any): string {
    const paramsStr = params ? JSON.stringify(params) : '';
    return `${this.getEndpoint()}_${operation}_${paramsStr}`;
  }

  protected getFromCache<R>(key: string): R | null {
    const entry = this.cache.get(key) as any;
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > this.cacheConfig.ttl) {
      this.cache.delete(key);
      return null;
    }

    this.log(`Cache hit for key: ${key}`);
    return entry.data as R;
  }

  protected setCache<R>(key: string, data: R): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.cacheConfig.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      key
    } as any);

    this.log(`Cache set for key: ${key}`);
  }

  protected clearCache(pattern?: string): void {
    if (pattern) {
      const keysToDelete: string[] = [];
      const keys = this.cache.keys();
      let key = keys.next();
      while (!key.done) {
        if (key.value.indexOf(pattern) !== -1) {
          keysToDelete.push(key.value);
        }
        key = keys.next();
      }
      keysToDelete.forEach(key => this.cache.delete(key));
      this.log(`Cache cleared for pattern: ${pattern}`);
    } else {
      this.cache.clear();
      this.log('Cache cleared completely');
    }
  }

  protected log(message: string, data?: any): void {
    if (this.logger) {
      this.logger.log(`[${(this.constructor as any).name}] ${message}`, data);
    } else {
      console.log(`[${(this.constructor as any).name}] ${message}`, data || '');
    }
  }
}

// Generic CRUD service
class CrudService<T extends { id: number }> extends BaseDataService<T> {
  private items: T[] = [];
  private nextId: number = 1;

  constructor(
    private endpoint: string,
    httpClient?: any,
    logger?: any
  ) {
    super(httpClient, logger);
  }

  getEndpoint(): string {
    return this.endpoint;
  }

  // CRUD operations with caching
  async getAll(useCache: boolean = true): Promise<ApiResponse<T[]>> {
    const cacheKey = this.getCacheKey('getAll');
    
    if (useCache) {
      const cached = this.getFromCache<T[]>(cacheKey);
      if (cached) {
        return {
          data: cached,
          success: true,
          timestamp: new Date()
        };
      }
    }

    try {
      // Simulate API call
      await this.delay(100);
      const data = [...this.items];
      
      if (useCache) {
        this.setCache(cacheKey, data);
      }

      this.log('Retrieved all items', { count: data.length });
      return {
        data,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error retrieving items', error);
      return {
        data: [],
        success: false,
        message: 'Failed to retrieve items',
        timestamp: new Date()
      };
    }
  }

  async getById(id: number, useCache: boolean = true): Promise<ApiResponse<T | null>> {
    const cacheKey = this.getCacheKey('getById', { id });
    
    if (useCache) {
      const cached = this.getFromCache<T | null>(cacheKey);
      if (cached !== undefined) {
        return {
          data: cached,
          success: true,
          timestamp: new Date()
        };
      }
    }

    try {
      await this.delay(50);
      let item: T | null = null;
      for (let i = 0; i < this.items.length; i++) {
        if (this.items[i].id === id) {
          item = this.items[i];
          break;
        }
      }
      
      if (useCache) {
        this.setCache(cacheKey, item);
      }

      this.log('Retrieved item by id', { id, found: !!item });
      return {
        data: item,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error retrieving item by id', { id, error });
      return {
        data: null,
        success: false,
        message: 'Failed to retrieve item',
        timestamp: new Date()
      };
    }
  }

  async create(item: Omit<T, 'id'>): Promise<ApiResponse<T>> {
    try {
      const validation = this.validateItem(item as T);
      if (!validation.valid) {
        return {
          data: null as any,
          success: false,
          message: validation.errors.join(', '),
          timestamp: new Date()
        };
      }

      await this.delay(100);
      const newItem = { ...item, id: this.nextId++ } as T;
      this.items.push(newItem);
      
      // Clear relevant cache entries
      this.clearCache('getAll');
      
      this.log('Created item', newItem);
      return {
        data: newItem,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error creating item', error);
      return {
        data: null as any,
        success: false,
        message: 'Failed to create item',
        timestamp: new Date()
      };
    }
  }

  async update(id: number, updates: Partial<T>): Promise<ApiResponse<T | null>> {
    try {
      let itemIndex = -1;
      for (let i = 0; i < this.items.length; i++) {
        if (this.items[i].id === id) {
          itemIndex = i;
          break;
        }
      }
      if (itemIndex === -1) {
        return {
          data: null,
          success: false,
          message: 'Item not found',
          timestamp: new Date()
        };
      }

      await this.delay(100);
      const updatedItem = { ...this.items[itemIndex], ...updates };
      
      const validation = this.validateItem(updatedItem);
      if (!validation.valid) {
        return {
          data: null,
          success: false,
          message: validation.errors.join(', '),
          timestamp: new Date()
        };
      }

      this.items[itemIndex] = updatedItem;
      
      // Clear relevant cache entries
      this.clearCache('getAll');
      this.clearCache(`getById_${JSON.stringify({ id })}`);
      
      this.log('Updated item', { id, updates });
      return {
        data: updatedItem,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error updating item', { id, error });
      return {
        data: null,
        success: false,
        message: 'Failed to update item',
        timestamp: new Date()
      };
    }
  }

  async delete(id: number): Promise<ApiResponse<boolean>> {
    try {
      let itemIndex = -1;
      for (let i = 0; i < this.items.length; i++) {
        if (this.items[i].id === id) {
          itemIndex = i;
          break;
        }
      }
      if (itemIndex === -1) {
        return {
          data: false,
          success: false,
          message: 'Item not found',
          timestamp: new Date()
        };
      }

      await this.delay(100);
      this.items.splice(itemIndex, 1);
      
      // Clear relevant cache entries
      this.clearCache();
      
      this.log('Deleted item', { id });
      return {
        data: true,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error deleting item', { id, error });
      return {
        data: false,
        success: false,
        message: 'Failed to delete item',
        timestamp: new Date()
      };
    }
  }

  // Advanced query methods
  async getPaginated(params: PaginationParams): Promise<ApiResponse<PaginatedResponse<T>>> {
    const cacheKey = this.getCacheKey('getPaginated', params);
    const cached = this.getFromCache<PaginatedResponse<T>>(cacheKey);
    
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date()
      };
    }

    try {
      await this.delay(150);
      
      let sortedItems = [...this.items];
      
      // Apply sorting
      if (params.sortBy) {
        sortedItems.sort((a, b) => {
          const aVal = (a as any)[params.sortBy!];
          const bVal = (b as any)[params.sortBy!];
          
          if (aVal < bVal) return params.sortOrder === 'desc' ? 1 : -1;
          if (aVal > bVal) return params.sortOrder === 'desc' ? -1 : 1;
          return 0;
        });
      }
      
      // Apply pagination
      const startIndex = (params.page - 1) * params.limit;
      const endIndex = startIndex + params.limit;
      const paginatedItems = sortedItems.slice(startIndex, endIndex);
      
      const result: PaginatedResponse<T> = {
        items: paginatedItems,
        total: this.items.length,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(this.items.length / params.limit)
      };
      
      this.setCache(cacheKey, result);
      
      this.log('Retrieved paginated items', params);
      return {
        data: result,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error retrieving paginated items', error);
      return {
        data: {
          items: [],
          total: 0,
          page: params.page,
          limit: params.limit,
          totalPages: 0
        },
        success: false,
        message: 'Failed to retrieve paginated items',
        timestamp: new Date()
      };
    }
  }

  async search(query: string, fields: (keyof T)[]): Promise<ApiResponse<T[]>> {
    const cacheKey = this.getCacheKey('search', { query, fields });
    const cached = this.getFromCache<T[]>(cacheKey);
    
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date()
      };
    }

    try {
      await this.delay(100);
      
      const lowercaseQuery = query.toLowerCase();
      const results = this.items.filter(item =>
        fields.some(field => {
          const value = item[field];
          return value && value.toString().toLowerCase().indexOf(lowercaseQuery) !== -1;
        })
      );
      
      this.setCache(cacheKey, results);
      
      this.log('Search completed', { query, fields, resultCount: results.length });
      return {
        data: results,
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error during search', error);
      return {
        data: [],
        success: false,
        message: 'Search failed',
        timestamp: new Date()
      };
    }
  }

  // Utility methods
  async bulkCreate(items: Omit<T, 'id'>[]): Promise<ApiResponse<T[]>> {
    try {
      const results: T[] = [];
      const errors: string[] = [];

      for (const item of items) {
        const result = await this.create(item);
        if (result.success && result.data) {
          results.push(result.data);
        } else {
          errors.push(result.message || 'Unknown error');
        }
      }

      return {
        data: results,
        success: errors.length === 0,
        message: errors.length > 0 ? `${errors.length} items failed: ${errors.join(', ')}` : undefined,
        timestamp: new Date()
      };
    } catch (error) {
      this.log('Error in bulk create', error);
      return {
        data: [],
        success: false,
        message: 'Bulk create failed',
        timestamp: new Date()
      };
    }
  }

  // Abstract method implementation (to be overridden)
  validateItem(item: T): { valid: boolean; errors: string[] } {
    // Basic validation - should be overridden in concrete implementations
    const errors: string[] = [];
    
    if (!item) {
      errors.push('Item is required');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Utility
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public methods for cache management
  clearServiceCache(): void {
    this.clearCache();
  }

  getCacheStats(): { size: number; maxSize: number; ttl: number } {
    return {
      size: this.cache.size,
      maxSize: this.cacheConfig.maxSize,
      ttl: this.cacheConfig.ttl
    };
  }
}

// Example concrete implementation
interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

class ProductService extends CrudService<Product> {
  constructor(httpClient?: any, logger?: any) {
    super('products', httpClient, logger);
    this.initializeProducts();
  }

  validateItem(product: Product): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!product.name || product.name.trim().length < 2) {
      errors.push('Product name must be at least 2 characters');
    }

    if (product.price < 0) {
      errors.push('Price cannot be negative');
    }

    if (!product.category || product.category.trim().length === 0) {
      errors.push('Category is required');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  async getByCategory(category: string): Promise<ApiResponse<Product[]>> {
    const cacheKey = this.getCacheKey('getByCategory', { category });
    const cached = this.getFromCache<Product[]>(cacheKey);
    
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date()
      };
    }

    const allProducts = await this.getAll();
    if (!allProducts.success) {
      return allProducts as ApiResponse<Product[]>;
    }

    const categoryProducts = allProducts.data.filter(p => p.category === category);
    this.setCache(cacheKey, categoryProducts);

    return {
      data: categoryProducts,
      success: true,
      timestamp: new Date()
    };
  }

  private initializeProducts(): void {
    const sampleProducts: Omit<Product, 'id'>[] = [
      { name: 'Laptop', price: 999.99, category: 'Electronics', inStock: true },
      { name: 'Book', price: 19.99, category: 'Education', inStock: true },
      { name: 'Chair', price: 149.99, category: 'Furniture', inStock: false }
    ];

    sampleProducts.forEach(async (product) => {
      await this.create(product);
    });
  }
}

export { 
  CrudService, 
  ProductService, 
  BaseDataService,
  Product,
  ApiResponse,
  PaginationParams,
  PaginatedResponse,
  CacheConfig
};