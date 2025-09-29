/**
 * Custom Pipes Examples for Angular Interview Practice
 * 
 * This file demonstrates:
 * - Pure and impure pipes
 * - Transform methods with parameters
 * - Async pipes and observables
 * - Performance considerations
 * - Real-world pipe examples
 */

// Mock Angular core imports for demonstration
interface PipeTransform {
  transform(value: any, ...args: any[]): any;
}

interface Pipe {
  name: string;
  pure?: boolean;
}

function Pipe(config: Pipe) {
  return function(target: any) {
    target.pipeName = config.name;
    target.pure = config.pure !== false;
    return target;
  };
}

// Mock Observable for demonstration
class Observable<T> {
  constructor(private subscriber: (observer: any) => void) {}
  
  subscribe(observer: any): any {
    this.subscriber(observer);
    return { unsubscribe: () => {} };
  }
  
  pipe(...operators: any[]): Observable<any> {
    return this;
  }
}

// ============================================================================
// BASIC PIPES
// ============================================================================

/**
 * Capitalize Pipe - Capitalizes first letter of each word
 * Pure pipe example
 */
@Pipe({ name: 'capitalize', pure: true })
export class CapitalizePipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

/**
 * Truncate Pipe - Truncates text with ellipsis
 * Demonstrates parameters in pipes
 */
@Pipe({ name: 'truncate', pure: true })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number = 50, ellipsis: string = '...'): string {
    if (!value) return '';
    
    if (value.length <= limit) {
      return value;
    }
    
    return value.substring(0, limit) + ellipsis;
  }
}

/**
 * Safe HTML Pipe - Sanitizes HTML content
 * Demonstrates security considerations
 */
@Pipe({ name: 'safeHtml', pure: true })
export class SafeHtmlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    
    // Basic HTML sanitization (in real app, use DomSanitizer)
    return value
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
}

// ============================================================================
// ADVANCED PIPES
// ============================================================================

/**
 * Filter Pipe - Filters arrays based on criteria
 * Impure pipe example (array mutations)
 */
@Pipe({ name: 'filter', pure: false })
export class FilterPipe implements PipeTransform {
  transform(items: any[], searchText: string, property?: string): any[] {
    if (!items || !searchText) {
      return items || [];
    }
    
    searchText = searchText.toLowerCase();
    
    return items.filter(item => {
      if (property) {
        return item[property]?.toString().toLowerCase().includes(searchText);
      }
      
      // Search in all string properties
      return Object.values(item).some(value => 
        value?.toString().toLowerCase().includes(searchText)
      );
    });
  }
}

/**
 * Sort Pipe - Sorts arrays by property
 * Demonstrates complex transformations
 */
@Pipe({ name: 'sort', pure: false })
export class SortPipe implements PipeTransform {
  transform(items: any[], property: string, direction: 'asc' | 'desc' = 'asc'): any[] {
    if (!items || !property) {
      return items || [];
    }
    
    return [...items].sort((a, b) => {
      const aValue = this.getNestedProperty(a, property);
      const bValue = this.getNestedProperty(b, property);
      
      let comparison = 0;
      
      if (aValue > bValue) {
        comparison = 1;
      } else if (aValue < bValue) {
        comparison = -1;
      }
      
      return direction === 'desc' ? comparison * -1 : comparison;
    });
  }
  
  private getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }
}

/**
 * Group By Pipe - Groups array items by property
 * Demonstrates complex data transformations
 */
@Pipe({ name: 'groupBy', pure: false })
export class GroupByPipe implements PipeTransform {
  transform(items: any[], property: string): { [key: string]: any[] } {
    if (!items || !property) {
      return {};
    }
    
    return items.reduce((groups, item) => {
      const key = this.getNestedProperty(item, property) || 'undefined';
      
      if (!groups[key]) {
        groups[key] = [];
      }
      
      groups[key].push(item);
      return groups;
    }, {} as { [key: string]: any[] });
  }
  
  private getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }
}

// ============================================================================
// UTILITY PIPES
// ============================================================================

/**
 * File Size Pipe - Formats bytes to human readable format
 * Demonstrates number formatting
 */
@Pipe({ name: 'fileSize', pure: true })
export class FileSizePipe implements PipeTransform {
  transform(bytes: number, decimals: number = 2): string {
    if (!bytes || bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
    
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}

/**
 * Time Ago Pipe - Shows relative time
 * Demonstrates date manipulation
 */
@Pipe({ name: 'timeAgo', pure: false })
export class TimeAgoPipe implements PipeTransform {
  transform(value: Date | string | number): string {
    if (!value) return '';
    
    const date = new Date(value);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const intervals = [
      { label: 'year', seconds: 31536000 },
      { label: 'month', seconds: 2592000 },
      { label: 'week', seconds: 604800 },
      { label: 'day', seconds: 86400 },
      { label: 'hour', seconds: 3600 },
      { label: 'minute', seconds: 60 },
      { label: 'second', seconds: 1 }
    ];
    
    for (const interval of intervals) {
      const count = Math.floor(diffInSeconds / interval.seconds);
      if (count >= 1) {
        return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
      }
    }
    
    return 'just now';
  }
}

/**
 * Highlight Pipe - Highlights search terms in text
 * Demonstrates string manipulation and HTML generation
 */
@Pipe({ name: 'highlight', pure: true })
export class HighlightPipe implements PipeTransform {
  transform(text: string, search: string, className: string = 'highlight'): string {
    if (!text || !search) {
      return text || '';
    }
    
    const regex = new RegExp(`(${this.escapeRegExp(search)})`, 'gi');
    return text.replace(regex, `<span class="${className}">$1</span>`);
  }
  
  private escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

// ============================================================================
// ASYNC AND OBSERVABLE PIPES
// ============================================================================

/**
 * Async Data Pipe - Handles async operations
 * Demonstrates async pipe patterns
 */
@Pipe({ name: 'asyncData', pure: false })
export class AsyncDataPipe implements PipeTransform {
  private cache = new Map<string, any>();
  private loading = new Set<string>();
  
  transform(url: string): Observable<any> {
    if (this.cache.has(url)) {
      return new Observable(observer => {
        observer.next(this.cache.get(url));
        observer.complete();
      });
    }
    
    if (this.loading.has(url)) {
      return new Observable(observer => {
        observer.next(null);
        observer.complete();
      });
    }
    
    this.loading.add(url);
    
    return new Observable(observer => {
      // Simulate async data loading
      setTimeout(() => {
        const data = { url, data: `Data for ${url}`, timestamp: Date.now() };
        this.cache.set(url, data);
        this.loading.delete(url);
        observer.next(data);
        observer.complete();
      }, 1000);
    });
  }
}

// ============================================================================
// PERFORMANCE-OPTIMIZED PIPES
// ============================================================================

/**
 * Memoized Pipe - Caches transformation results
 * Demonstrates performance optimization
 */
@Pipe({ name: 'memoized', pure: true })
export class MemoizedPipe implements PipeTransform {
  private cache = new Map<string, any>();
  
  transform(value: any, transformFn: string, ...args: any[]): any {
    const cacheKey = JSON.stringify({ value, transformFn, args });
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }
    
    let result: any;
    
    switch (transformFn) {
      case 'reverse':
        result = Array.isArray(value) ? [...value].reverse() : value;
        break;
      case 'uppercase':
        result = typeof value === 'string' ? value.toUpperCase() : value;
        break;
      case 'multiply':
        result = typeof value === 'number' ? value * (args[0] || 1) : value;
        break;
      default:
        result = value;
    }
    
    this.cache.set(cacheKey, result);
    return result;
  }
}

// ============================================================================
// VALIDATION PIPES
// ============================================================================

/**
 * Validation Pipe - Validates input values
 * Demonstrates validation patterns
 */
@Pipe({ name: 'validate', pure: true })
export class ValidationPipe implements PipeTransform {
  transform(value: any, validationType: string, options?: any): { valid: boolean; message?: string } {
    switch (validationType) {
      case 'email':
        return this.validateEmail(value);
      case 'phone':
        return this.validatePhone(value);
      case 'url':
        return this.validateUrl(value);
      case 'length':
        return this.validateLength(value, options);
      case 'pattern':
        return this.validatePattern(value, options);
      default:
        return { valid: true };
    }
  }
  
  private validateEmail(value: string): { valid: boolean; message?: string } {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = emailRegex.test(value);
    return {
      valid,
      message: valid ? undefined : 'Invalid email format'
    };
  }
  
  private validatePhone(value: string): { valid: boolean; message?: string } {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    const valid = phoneRegex.test(value);
    return {
      valid,
      message: valid ? undefined : 'Invalid phone number format'
    };
  }
  
  private validateUrl(value: string): { valid: boolean; message?: string } {
    try {
      new URL(value);
      return { valid: true };
    } catch {
      return { valid: false, message: 'Invalid URL format' };
    }
  }
  
  private validateLength(value: string, options: { min?: number; max?: number }): { valid: boolean; message?: string } {
    const length = value?.length || 0;
    
    if (options.min && length < options.min) {
      return { valid: false, message: `Minimum length is ${options.min}` };
    }
    
    if (options.max && length > options.max) {
      return { valid: false, message: `Maximum length is ${options.max}` };
    }
    
    return { valid: true };
  }
  
  private validatePattern(value: string, options: { pattern: string }): { valid: boolean; message?: string } {
    const regex = new RegExp(options.pattern);
    const valid = regex.test(value);
    return {
      valid,
      message: valid ? undefined : 'Value does not match required pattern'
    };
  }
}

// ============================================================================
// USAGE EXAMPLES COMPONENT
// ============================================================================

/**
 * Component demonstrating pipe usage
 */
export class PipeExamplesComponent {
  // Sample data for demonstrations
  users = [
    { id: 1, name: 'john doe', email: 'john@example.com', age: 25, department: 'IT' },
    { id: 2, name: 'jane smith', email: 'jane@example.com', age: 30, department: 'HR' },
    { id: 3, name: 'bob johnson', email: 'bob@example.com', age: 35, department: 'IT' }
  ];
  
  searchTerm = '';
  sortProperty = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  longText = 'This is a very long text that needs to be truncated for display purposes in the user interface.';
  
  fileSize = 1024 * 1024 * 2.5; // 2.5 MB
  
  createdDate = new Date('2023-01-15T10:30:00');
  
  // Simulated template (would be in .html file)
  template = `
    <!-- Basic Pipes -->
    <div class="pipe-examples">
      <h2>Basic Pipes</h2>
      
      <!-- Capitalize Pipe -->
      <p>Original: {{ users[0].name }}</p>
      <p>Capitalized: {{ users[0].name | capitalize }}</p>
      
      <!-- Truncate Pipe -->
      <p>Full text: {{ longText }}</p>
      <p>Truncated: {{ longText | truncate:50:'...' }}</p>
      
      <!-- File Size Pipe -->
      <p>File size: {{ fileSize | fileSize }}</p>
      
      <!-- Time Ago Pipe -->
      <p>Created: {{ createdDate | timeAgo }}</p>
      
      <!-- Highlight Pipe -->
      <div [innerHTML]="longText | highlight:'text':'search-highlight'"></div>
    </div>
    
    <!-- Array Pipes -->
    <div class="array-pipes">
      <h2>Array Manipulation Pipes</h2>
      
      <!-- Filter Pipe -->
      <input [(ngModel)]="searchTerm" placeholder="Search users...">
      <div *ngFor="let user of users | filter:searchTerm:'name'">
        {{ user.name | capitalize }} - {{ user.email }}
      </div>
      
      <!-- Sort Pipe -->
      <select [(ngModel)]="sortProperty">
        <option value="name">Name</option>
        <option value="age">Age</option>
        <option value="department">Department</option>
      </select>
      
      <select [(ngModel)]="sortDirection">
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
      
      <div *ngFor="let user of users | sort:sortProperty:sortDirection">
        {{ user.name | capitalize }} ({{ user.age }})
      </div>
      
      <!-- Group By Pipe -->
      <div *ngFor="let group of users | groupBy:'department' | keyvalue">
        <h3>{{ group.key }}</h3>
        <div *ngFor="let user of group.value">
          {{ user.name | capitalize }}
        </div>
      </div>
    </div>
    
    <!-- Validation Pipes -->
    <div class="validation-pipes">
      <h2>Validation Pipes</h2>
      
      <input #emailInput type="email" placeholder="Enter email">
      <div [ngClass]="{'valid': (emailInput.value | validate:'email').valid, 'invalid': !(emailInput.value | validate:'email').valid}">
        {{ (emailInput.value | validate:'email').message || 'Valid email' }}
      </div>
      
      <input #phoneInput type="tel" placeholder="Enter phone">
      <div [ngClass]="{'valid': (phoneInput.value | validate:'phone').valid, 'invalid': !(phoneInput.value | validate:'phone').valid}">
        {{ (phoneInput.value | validate:'phone').message || 'Valid phone' }}
      </div>
    </div>
    
    <!-- Async Pipes -->
    <div class="async-pipes">
      <h2>Async Pipes</h2>
      
      <div *ngIf="'https://api.example.com/users' | asyncData | async as userData">
        <p>Loaded: {{ userData.data }}</p>
        <p>Timestamp: {{ userData.timestamp | date:'medium' }}</p>
      </div>
    </div>
    
    <!-- Performance Pipes -->
    <div class="performance-pipes">
      <h2>Performance Optimized Pipes</h2>
      
      <p>Memoized reverse: {{ users | memoized:'reverse' | json }}</p>
      <p>Memoized uppercase: {{ 'hello world' | memoized:'uppercase' }}</p>
      <p>Memoized multiply: {{ 5 | memoized:'multiply':3 }}</p>
    </div>
  `;
  
  // Simulated styles (would be in .css/.scss file)
  styles = `
    .pipe-examples {
      margin: 20px 0;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    
    .search-highlight {
      background-color: yellow;
      font-weight: bold;
    }
    
    .valid {
      color: green;
    }
    
    .invalid {
      color: red;
    }
    
    .array-pipes select,
    .array-pipes input {
      margin: 5px;
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    
    .validation-pipes input {
      display: block;
      margin: 10px 0;
      padding: 8px;
      width: 200px;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    
    .async-pipes,
    .performance-pipes {
      margin: 20px 0;
      padding: 15px;
      background-color: #f5f5f5;
      border-radius: 6px;
    }
  `;
  
  // Methods for pipe demonstrations
  demonstratePipeChaining(): void {
    // Example of chaining multiple pipes
    const result = this.users
      .filter(user => user.department === 'IT')
      .map(user => ({
        ...user,
        displayName: user.name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ')
      }))
      .sort((a, b) => a.age - b.age);
    
    console.log('Chained operations result:', result);
  }
  
  demonstrateAsyncPipe(): void {
    // Example of creating observables for async pipe
    const userStream = new Observable(observer => {
      setTimeout(() => {
        observer.next(this.users);
        observer.complete();
      }, 1000);
    });
    
    console.log('Async pipe demonstration with observable');
  }
  
  demonstratePipePerformance(): void {
    // Performance comparison between pure and impure pipes
    console.log('Pure pipes are called only when input changes');
    console.log('Impure pipes are called on every change detection cycle');
    console.log('Use pure pipes when possible for better performance');
  }
}

// Export all pipes for module registration
export const CUSTOM_PIPES = [
  CapitalizePipe,
  TruncatePipe,
  SafeHtmlPipe,
  FilterPipe,
  SortPipe,
  GroupByPipe,
  FileSizePipe,
  TimeAgoPipe,
  HighlightPipe,
  AsyncDataPipe,
  MemoizedPipe,
  ValidationPipe
];

/**
 * Interview Questions and Answers:
 * 
 * Q: What's the difference between pure and impure pipes?
 * A: Pure pipes are only called when input values change (reference or primitive).
 *    Impure pipes are called on every change detection cycle.
 *    Pure pipes are more performant but can't detect changes within objects/arrays.
 * 
 * Q: How do you pass parameters to pipes?
 * A: Use colon syntax: {{ value | pipeName:param1:param2 }}
 * 
 * Q: When should you use async pipe?
 * A: When working with observables or promises. It automatically subscribes/unsubscribes
 *    and handles the async data lifecycle.
 * 
 * Q: How do you create a custom pipe?
 * A: Implement PipeTransform interface, use @Pipe decorator, and implement transform method.
 * 
 * Q: What are the performance implications of pipes?
 * A: Impure pipes can impact performance as they run on every change detection.
 *    Pure pipes are cached and only run when inputs change.
 *    Consider memoization for expensive operations.
 */