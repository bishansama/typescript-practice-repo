/**
 * Angular Performance Optimization Examples for Interview Practice
 * 
 * This file demonstrates:
 * - OnPush Change Detection Strategy
 * - Lazy Loading and Code Splitting
 * - Tree Shaking and Bundle Optimization
 * - Virtual Scrolling
 * - TrackBy Functions
 * - Async Pipe Usage
 * - Memory Leak Prevention
 * - Image Optimization
 * - Preloading Strategies
 * - Performance Monitoring
 */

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

// ============================================================================
// MOCK ANGULAR TYPES (for demonstration without actual Angular dependency)
// ============================================================================

interface OnInit {
  ngOnInit(): void;
}

interface OnDestroy {
  ngOnDestroy(): void;
}

interface DoCheck {
  ngDoCheck(): void;
}

interface AfterViewInit {
  ngAfterViewInit(): void;
}

enum ChangeDetectionStrategy {
  Default = 0,
  OnPush = 1
}

interface ComponentConfig {
  selector: string;
  template?: string;
  templateUrl?: string;
  styleUrls?: string[];
  changeDetection?: ChangeDetectionStrategy;
  standalone?: boolean;
  imports?: any[];
}

interface InjectableConfig {
  providedIn?: 'root' | 'platform' | 'any' | null;
}

interface PipeConfig {
  name: string;
  pure?: boolean;
}

interface DirectiveConfig {
  selector: string;
}

interface InputConfig {
  alias?: string;
}

interface OutputConfig {
  alias?: string;
}

interface ViewChildConfig {
  selector: string;
  static?: boolean;
}

interface HostListenerConfig {
  eventName: string;
  args?: string[];
}

interface ElementRef {
  nativeElement: any;
}

// Mock decorators
const Component = (config: ComponentConfig) => (target: any) => target;
const Injectable = (config?: InjectableConfig) => (target: any) => target;
const Pipe = (config: PipeConfig) => (target: any) => target;
const Directive = (config: DirectiveConfig) => (target: any) => target;
const Input = (alias?: any) => (target: any, propertyKey?: any) => {};
const Output = (alias?: any) => (target: any, propertyKey?: any) => {};
const ViewChild = (selector: any, options?: any) => (target: any, propertyKey?: any) => {};
const HostListener = (eventName: any, args?: any) => (target: any, propertyKey?: any, descriptor?: any) => {};

// Mock RxJS types
interface Observable<T> {
  subscribe(observer: any): any;
  pipe(...operators: any[]): Observable<any>;
}

interface Subject<T> extends Observable<T> {
  next(value: T): void;
  complete(): void;
}

interface BehaviorSubject<T> extends Subject<T> {
  getValue(): T;
}

interface EventEmitter<T> extends Subject<T> {}

class MockObservable<T> implements Observable<T> {
  constructor(private subscribeFn: (observer: any) => void) {}
  
  subscribe(observer: any): any {
    this.subscribeFn(observer);
    return { unsubscribe: () => {} };
  }
  
  pipe(...operators: any[]): Observable<any> {
    return this;
  }
}

class MockBehaviorSubject<T> implements BehaviorSubject<T> {
  constructor(private value: T) {}
  
  getValue(): T {
    return this.value;
  }
  
  next(value: T): void {
    this.value = value;
  }
  
  complete(): void {}
  
  subscribe(observer: any): any {
    if (typeof observer === 'function') {
      observer(this.value);
    } else {
      observer.next?.(this.value);
    }
    return { unsubscribe: () => {} };
  }
  
  pipe(...operators: any[]): Observable<any> {
    return this;
  }
}

class MockEventEmitter<T> implements EventEmitter<T> {
  private observers: any[] = [];
  
  next(value: T): void {
    this.observers.forEach(observer => {
      if (typeof observer === 'function') {
        observer(value);
      } else {
        observer.next?.(value);
      }
    });
  }
  
  complete(): void {
    this.observers = [];
  }
  
  subscribe(observer: any): any {
    this.observers.push(observer);
    return {
      unsubscribe: () => {
        const index = this.observers.indexOf(observer);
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
const takeUntil = <T>(notifier: Observable<any>) => (source: Observable<T>): Observable<T> => source;
const debounceTime = <T>(dueTime: number) => (source: Observable<T>): Observable<T> => source;
const distinctUntilChanged = <T>() => (source: Observable<T>): Observable<T> => source;
const map = <T, R>(fn: (value: T) => R) => (source: Observable<T>): Observable<R> => 
  new MockObservable<R>(observer => {
    source.subscribe({
      next: (value: T) => observer.next?.(fn(value)),
      error: (error: any) => observer.error?.(error),
      complete: () => observer.complete?.()
    });
  });

// ============================================================================
// DATA INTERFACES
// ============================================================================

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: Date;
  role: 'admin' | 'user' | 'moderator';
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  rating: number;
  inStock: boolean;
}

interface ListItem {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  type: 'message' | 'notification' | 'alert';
}

interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
  bundleSize: number;
  changeDetectionCycles: number;
}

// ============================================================================
// ONPUSH CHANGE DETECTION EXAMPLES
// ============================================================================

/**
 * OnPush Component Example
 * Demonstrates optimized change detection strategy
 */
@Component({
  selector: 'app-onpush-user-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="user-card" [class.active]="user.isActive">
      <img [src]="user.avatar || defaultAvatar" [alt]="user.name">
      <div class="user-info">
        <h3>{{ user.name }}</h3>
        <p>{{ user.email }}</p>
        <span class="role">{{ user.role | titlecase }}</span>
        <span class="last-login" *ngIf="user.lastLogin">
          Last login: {{ user.lastLogin | date:'short' }}
        </span>
      </div>
      <div class="actions">
        <button (click)="onEdit()" [disabled]="!canEdit">Edit</button>
        <button (click)="onDelete()" [disabled]="!canDelete">Delete</button>
      </div>
    </div>
  `,
  styleUrls: ['./user-card.component.css']
})
export class OnPushUserCardComponent implements OnInit, OnDestroy {
  @Input() user!: User;
  @Input() canEdit: boolean = false;
  @Input() canDelete: boolean = false;
  @Output() edit = new MockEventEmitter<User>();
  @Output() delete = new MockEventEmitter<string>();

  defaultAvatar = '/assets/default-avatar.png';
  private destroy$ = new MockBehaviorSubject<boolean>(false);

  ngOnInit(): void {
    // Component initialization
    console.log('OnPush component initialized for user:', this.user.name);
  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  }

  onEdit(): void {
    if (this.canEdit) {
      this.edit.next(this.user);
    }
  }

  onDelete(): void {
    if (this.canDelete) {
      this.delete.next(this.user.id);
    }
  }

  // This method won't trigger change detection in OnPush strategy
  // unless input properties change or events are triggered
  updateInternalState(): void {
    console.log('Internal state updated - no change detection triggered');
  }
}

/**
 * OnPush Parent Component
 * Demonstrates proper data flow with OnPush children
 */
@Component({
  selector: 'app-onpush-user-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="user-list">
      <div class="filters">
        <input 
          type="text" 
          placeholder="Search users..."
          [value]="searchQuery"
          (input)="onSearchChange($event)"
        >
        <select (change)="onRoleFilter($event)">
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="moderator">Moderator</option>
        </select>
      </div>
      
      <div class="users">
        <app-onpush-user-card
          *ngFor="let user of filteredUsers$ | async; trackBy: trackByUserId"
          [user]="user"
          [canEdit]="canEditUser(user)"
          [canDelete]="canDeleteUser(user)"
          (edit)="onUserEdit($event)"
          (delete)="onUserDelete($event)"
        ></app-onpush-user-card>
      </div>
      
      <div class="loading" *ngIf="loading$ | async">
        Loading users...
      </div>
    </div>
  `
})
export class OnPushUserListComponent implements OnInit, OnDestroy {
  @Input() users: User[] = [];
  
  searchQuery = '';
  selectedRole = '';
  
  // Use observables for reactive data flow
  users$ = new MockBehaviorSubject<User[]>([]);
  loading$ = new MockBehaviorSubject<boolean>(false);
  filteredUsers$: Observable<User[]>;
  
  private destroy$ = new MockBehaviorSubject<boolean>(false);

  constructor() {
    // Set up reactive data pipeline
    this.filteredUsers$ = this.users$.pipe(
      map((users: User[]) => this.filterUsers(users)),
      takeUntil(this.destroy$)
    );
  }

  ngOnInit(): void {
    this.users$.next(this.users);
  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  }

  // TrackBy function for optimal *ngFor performance
  trackByUserId(index: number, user: User): string {
    return user.id;
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery = target.value;
    this.updateFilteredUsers();
  }

  onRoleFilter(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedRole = target.value;
    this.updateFilteredUsers();
  }

  onUserEdit(user: User): void {
    console.log('Edit user:', user);
    // Trigger change detection by updating the users array reference
    const updatedUsers = this.users$.getValue().map(u => 
      u.id === user.id ? { ...u, name: u.name + ' (edited)' } : u
    );
    this.users$.next(updatedUsers);
  }

  onUserDelete(userId: string): void {
    console.log('Delete user:', userId);
    // Trigger change detection by creating new array reference
    const updatedUsers = this.users$.getValue().filter(u => u.id !== userId);
    this.users$.next(updatedUsers);
  }

  canEditUser(user: User): boolean {
    return user.role !== 'admin';
  }

  canDeleteUser(user: User): boolean {
    return user.role === 'user';
  }

  private filterUsers(users: User[]): User[] {
    let filtered = users;

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().indexOf(query) !== -1 ||
        user.email.toLowerCase().indexOf(query) !== -1
      );
    }

    if (this.selectedRole) {
      filtered = filtered.filter(user => user.role === this.selectedRole);
    }

    return filtered;
  }

  private updateFilteredUsers(): void {
    // Trigger change detection by emitting current users
    this.users$.next(this.users$.getValue());
  }
}

// ============================================================================
// LAZY LOADING EXAMPLES
// ============================================================================

/**
 * Lazy Loading Module Configuration
 */
interface Route {
  path: string;
  loadChildren?: () => Promise<any>;
  component?: any;
  canActivate?: any[];
  data?: any;
}

/**
 * App Routing with Lazy Loading
 */
export const APP_ROUTES: Route[] = [
  {
    path: '',
    component: 'DashboardComponent'
  },
  {
    path: 'dashboard',
    component: 'DashboardComponent'
  },
  {
    // Lazy load users module
    path: 'users',
    loadChildren: () => Promise.resolve({ UsersModule: 'UsersModule' })
  },
  {
    // Lazy load products module
    path: 'products',
    loadChildren: () => Promise.resolve({ ProductsModule: 'ProductsModule' })
  },
  {
    // Lazy load admin module with guard
    path: 'admin',
    loadChildren: () => Promise.resolve({ AdminModule: 'AdminModule' }),
    canActivate: ['AdminGuard']
  },
  {
    // Lazy load reports with preloading
    path: 'reports',
    loadChildren: () => Promise.resolve({ ReportsModule: 'ReportsModule' }),
    data: { preload: true }
  }
];

/**
 * Lazy Loaded Feature Module Example
 */
interface NgModuleConfig {
  declarations?: any[];
  imports?: any[];
  providers?: any[];
  exports?: any[];
}

const NgModule = (config: NgModuleConfig) => (target: any) => target;

@NgModule({
  declarations: [
    'UsersListComponent',
    'UserDetailComponent',
    'UserFormComponent'
  ],
  imports: [
    'CommonModule',
    'ReactiveFormsModule',
    'UsersRoutingModule'
  ],
  providers: [
    'UsersService',
    'UserResolver'
  ]
})
export class UsersModule {}

/**
 * Feature Routing Module
 */
export const USERS_ROUTES: Route[] = [
  {
    path: '',
    component: 'UsersListComponent'
  },
  {
    path: 'new',
    component: 'UserFormComponent'
  },
  {
    path: ':id',
    component: 'UserDetailComponent',
    data: { user: 'UserResolver' }
  },
  {
    path: ':id/edit',
    component: 'UserFormComponent',
    data: { user: 'UserResolver' }
  }
];

/**
 * Custom Preloading Strategy
 */
@Injectable({ providedIn: 'root' })
export class CustomPreloadingStrategy {
  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Preload modules marked with preload: true
    if (route.data && route.data['preload']) {
      console.log('Preloading module:', route.path);
      return load();
    }
    
    // Don't preload by default
    return new MockObservable(observer => observer.complete());
  }
}

/**
 * Selective Preloading Strategy
 */
@Injectable({ providedIn: 'root' })
export class SelectivePreloadingStrategy {
  private preloadedModules: string[] = [];

  preload(route: Route, load: () => Observable<any>): Observable<any> {
    const shouldPreload = this.shouldPreloadModule(route);
    
    if (shouldPreload && route.path) {
      console.log('Preloading module:', route.path);
      this.preloadedModules.push(route.path);
      return load();
    }
    
    return new MockObservable(observer => observer.complete());
  }

  getPreloadedModules(): string[] {
    return [...this.preloadedModules];
  }

  private shouldPreloadModule(route: Route): boolean {
    // Preload based on user role, connection speed, etc.
    const userRole = this.getCurrentUserRole();
    const connectionSpeed = this.getConnectionSpeed();
    
    // Don't preload on slow connections
    if (connectionSpeed === 'slow') {
      return false;
    }
    
    // Preload admin modules for admin users
    if (route.path === 'admin' && userRole === 'admin') {
      return true;
    }
    
    // Preload commonly used modules
    const commonModules = ['users', 'products'];
    return commonModules.indexOf(route.path || '') !== -1;
  }

  private getCurrentUserRole(): string {
    // Mock implementation
    return 'user';
  }

  private getConnectionSpeed(): string {
    // Mock implementation - in real app, use Navigator API
    return 'fast';
  }
}

// ============================================================================
// VIRTUAL SCROLLING EXAMPLES
// ============================================================================

/**
 * Virtual Scrolling Component
 * Handles large lists efficiently
 */
@Component({
  selector: 'app-virtual-scroll-list',
  template: `
    <div class="virtual-scroll-container" 
         [style.height.px]="containerHeight"
         (scroll)="onScroll($event)">
      
      <!-- Spacer for items above viewport -->
      <div [style.height.px]="topSpacerHeight"></div>
      
      <!-- Visible items -->
      <div class="virtual-item"
           *ngFor="let item of visibleItems; trackBy: trackByItemId"
           [style.height.px]="itemHeight">
        <app-list-item [item]="item"></app-list-item>
      </div>
      
      <!-- Spacer for items below viewport -->
      <div [style.height.px]="bottomSpacerHeight"></div>
    </div>
  `,
  styleUrls: ['./virtual-scroll-list.component.css']
})
export class VirtualScrollListComponent implements OnInit, OnDestroy {
  @Input() items: ListItem[] = [];
  @Input() itemHeight: number = 60;
  @Input() containerHeight: number = 400;
  @Input() bufferSize: number = 5;

  visibleItems: ListItem[] = [];
  topSpacerHeight: number = 0;
  bottomSpacerHeight: number = 0;

  private startIndex: number = 0;
  private endIndex: number = 0;
  private visibleCount: number = 0;

  ngOnInit(): void {
    this.visibleCount = Math.ceil(this.containerHeight / this.itemHeight);
    this.updateVisibleItems();
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }

  trackByItemId(index: number, item: ListItem): string {
    return item.id;
  }

  onScroll(event: Event): void {
    const target = event.target as HTMLElement;
    const scrollTop = target.scrollTop;
    
    // Calculate which items should be visible
    const newStartIndex = Math.floor(scrollTop / this.itemHeight);
    const newEndIndex = Math.min(
      newStartIndex + this.visibleCount + this.bufferSize * 2,
      this.items.length
    );

    // Only update if the visible range changed
    if (newStartIndex !== this.startIndex || newEndIndex !== this.endIndex) {
      this.startIndex = Math.max(0, newStartIndex - this.bufferSize);
      this.endIndex = newEndIndex;
      this.updateVisibleItems();
    }
  }

  private updateVisibleItems(): void {
    // Extract visible items
    this.visibleItems = this.items.slice(this.startIndex, this.endIndex);
    
    // Calculate spacer heights
    this.topSpacerHeight = this.startIndex * this.itemHeight;
    this.bottomSpacerHeight = (this.items.length - this.endIndex) * this.itemHeight;
  }
}

/**
 * List Item Component for Virtual Scrolling
 */
@Component({
  selector: 'app-list-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="list-item" [class]="'type-' + item.type">
      <div class="item-icon">
        <i [class]="getIconClass()"></i>
      </div>
      <div class="item-content">
        <h4>{{ item.title }}</h4>
        <p>{{ item.description }}</p>
        <span class="timestamp">{{ item.timestamp | date:'short' }}</span>
      </div>
      <div class="item-actions">
        <button (click)="onAction('view')">View</button>
        <button (click)="onAction('edit')">Edit</button>
      </div>
    </div>
  `
})
export class ListItemComponent {
  @Input() item!: ListItem;
  @Output() action = new MockEventEmitter<{action: string, item: ListItem}>();

  getIconClass(): string {
    const iconMap = {
      'message': 'icon-message',
      'notification': 'icon-bell',
      'alert': 'icon-warning'
    };
    return iconMap[this.item.type] || 'icon-default';
  }

  onAction(action: string): void {
    this.action.next({ action, item: this.item });
  }
}

// ============================================================================
// TREE SHAKING AND BUNDLE OPTIMIZATION
// ============================================================================

/**
 * Tree Shaking Examples
 * Demonstrates how to write tree-shakable code
 */

// ❌ Bad: Default export prevents tree shaking
// export default {
//   utilityA: () => {},
//   utilityB: () => {},
//   utilityC: () => {}
// };

// ✅ Good: Named exports enable tree shaking
export const utilityA = (): string => {
  return 'Utility A result';
};

export const utilityB = (input: number): number => {
  return input * 2;
};

export const utilityC = (items: any[]): any[] => {
  return items.filter(item => item.active);
};

/**
 * Barrel Exports with Tree Shaking
 */
// utils/index.ts - Barrel file example
// In a real application, these would be separate files:
// export { utilityA } from './utility-a';
// export { utilityB } from './utility-b';
// export { utilityC } from './utility-c';

// ✅ Good: Import only what you need
// import { utilityA, utilityB } from './utils';

// ❌ Bad: Imports everything
// import * as utils from './utils';

/**
 * Conditional Imports for Bundle Splitting
 */
@Injectable({ providedIn: 'root' })
export class FeatureService {
  async loadAdvancedFeature(): Promise<any> {
    // Simulate loading an advanced feature module
    return Promise.resolve({ AdvancedFeatureModule: 'AdvancedFeatureModule' });
  }

  async loadChartsLibrary(): Promise<any> {
    // Conditional loading of heavy libraries
    if (this.shouldLoadCharts()) {
      return Promise.resolve({ Chart: 'Chart' });
    }
    return null;
  }

  private shouldLoadCharts(): boolean {
    // Load charts only when needed
    return window.innerWidth > 768; // Desktop only
  }
}

/**
 * Bundle Analysis Helper
 */
@Injectable({ providedIn: 'root' })
export class BundleAnalysisService {
  private loadTimes: { [key: string]: number } = {};

  measureModuleLoad(moduleName: string): void {
    const startTime = performance.now();
    
    // Simulate module loading
    setTimeout(() => {
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      this.loadTimes[moduleName] = loadTime;
      
      console.log(`Module ${moduleName} loaded in ${loadTime.toFixed(2)}ms`);
    }, Math.random() * 100);
  }

  getBundleMetrics(): PerformanceMetrics {
    return {
      loadTime: this.getAverageLoadTime(),
      renderTime: this.getRenderTime(),
      memoryUsage: this.getMemoryUsage(),
      bundleSize: this.getBundleSize(),
      changeDetectionCycles: this.getChangeDetectionCycles()
    };
  }

  private getAverageLoadTime(): number {
    const times: number[] = [];
    for (const key in this.loadTimes) {
      if (this.loadTimes.hasOwnProperty(key)) {
        times.push(this.loadTimes[key]);
      }
    }
    return times.reduce((sum, time) => sum + time, 0) / times.length || 0;
  }

  private getRenderTime(): number {
    // Mock implementation
    return performance.now() % 100;
  }

  private getMemoryUsage(): number {
    // Mock implementation - in real app use performance.memory
    return Math.random() * 50;
  }

  private getBundleSize(): number {
    // Mock implementation
    return Math.random() * 1000 + 500;
  }

  private getChangeDetectionCycles(): number {
    // Mock implementation
    return Math.floor(Math.random() * 10);
  }
}

// ============================================================================
// MEMORY LEAK PREVENTION
// ============================================================================

/**
 * Memory Leak Prevention Examples
 */
@Component({
  selector: 'app-memory-safe',
  template: `
    <div class="memory-safe-component">
      <h3>Memory Safe Component</h3>
      <p>Data: {{ data$ | async | json }}</p>
      <button (click)="loadData()">Load Data</button>
      <button (click)="startPolling()">Start Polling</button>
      <button (click)="stopPolling()">Stop Polling</button>
    </div>
  `
})
export class MemorySafeComponent implements OnInit, OnDestroy {
  data$ = new MockBehaviorSubject<any>(null);
  
  // ✅ Good: Use destroy subject for cleanup
  private destroy$ = new MockBehaviorSubject<boolean>(false);
  private pollingInterval?: number;

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    // ✅ Good: Use takeUntil for automatic unsubscription
    this.dataService.getData()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any) => {
        this.data$.next(data);
      });

    // ✅ Good: Use async pipe in template instead of manual subscription
    // The async pipe automatically handles subscription/unsubscription
  }

  ngOnDestroy(): void {
    // ✅ Good: Clean up subscriptions
    this.destroy$.next(true);
    this.destroy$.complete();
    
    // ✅ Good: Clear intervals
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
    
    // ✅ Good: Complete subjects
    this.data$.complete();
  }

  loadData(): void {
    this.dataService.loadData()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any) => {
        this.data$.next(data);
      });
  }

  startPolling(): void {
    this.stopPolling(); // Clear existing interval
    
    this.pollingInterval = window.setInterval(() => {
      this.loadData();
    }, 5000);
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = undefined;
    }
  }

  // ❌ Bad: This would cause memory leaks
  // ngOnInit(): void {
  //   this.dataService.getData().subscribe(data => {
  //     this.data = data; // No unsubscription!
  //   });
  //   
  //   setInterval(() => {
  //     this.loadData(); // Interval never cleared!
  //   }, 5000);
  // }
}

/**
 * Data Service with Proper Resource Management
 */
@Injectable({ providedIn: 'root' })
export class DataService {
  private cache: { [key: string]: any } = {};
  private activeRequests: { [key: string]: Observable<any> } = {};

  getData(): Observable<any> {
    return new MockObservable(observer => {
      // Simulate async data loading
      setTimeout(() => {
        observer.next({ id: 1, name: 'Sample Data' });
        observer.complete();
      }, 1000);
    });
  }

  loadData(): Observable<any> {
    const cacheKey = 'data';
    
    // Return cached data if available
    if (this.cache.hasOwnProperty(cacheKey)) {
      return new MockObservable(observer => {
        observer.next(this.cache[cacheKey]);
        observer.complete();
      });
    }

    // Return existing request if in progress
    if (this.activeRequests.hasOwnProperty(cacheKey)) {
      return this.activeRequests[cacheKey];
    }

    // Create new request
    const request$ = new MockObservable(observer => {
      setTimeout(() => {
        const data = { id: Date.now(), name: 'Fresh Data' };
        this.cache[cacheKey] = data;
        delete this.activeRequests[cacheKey];
        observer.next(data);
        observer.complete();
      }, 2000);
    });

    this.activeRequests[cacheKey] = request$;
    return request$;
  }

  clearCache(): void {
    this.cache = {};
  }
}

// ============================================================================
// IMAGE OPTIMIZATION EXAMPLES
// ============================================================================

/**
 * Optimized Image Component
 */
@Component({
  selector: 'app-optimized-image',
  template: `
    <div class="image-container" [style.width.px]="width" [style.height.px]="height">
      <img
        [src]="currentSrc"
        [alt]="alt"
        [loading]="loading"
        [width]="width"
        [height]="height"
        (load)="onImageLoad()"
        (error)="onImageError()"
        [class.loaded]="isLoaded"
        [class.error]="hasError"
      >
      
      <div class="placeholder" *ngIf="!isLoaded && !hasError">
        <div class="skeleton"></div>
      </div>
      
      <div class="error-placeholder" *ngIf="hasError">
        <i class="icon-error"></i>
        <span>Failed to load image</span>
      </div>
    </div>
  `,
  styleUrls: ['./optimized-image.component.css']
})
export class OptimizedImageComponent implements OnInit {
  @Input() src!: string;
  @Input() alt: string = '';
  @Input() width: number = 300;
  @Input() height: number = 200;
  @Input() loading: 'lazy' | 'eager' = 'lazy';
  @Input() fallbackSrc?: string;

  currentSrc: string = '';
  isLoaded: boolean = false;
  hasError: boolean = false;

  ngOnInit(): void {
    this.currentSrc = this.getOptimizedSrc();
  }

  onImageLoad(): void {
    this.isLoaded = true;
    this.hasError = false;
  }

  onImageError(): void {
    this.hasError = true;
    this.isLoaded = false;
    
    if (this.fallbackSrc && this.currentSrc !== this.fallbackSrc) {
      this.currentSrc = this.fallbackSrc;
      this.hasError = false;
    }
  }

  private getOptimizedSrc(): string {
    // Generate responsive image URL based on container size
    const devicePixelRatio = window.devicePixelRatio || 1;
    const targetWidth = Math.ceil(this.width * devicePixelRatio);
    const targetHeight = Math.ceil(this.height * devicePixelRatio);
    
    // In a real app, this would use a CDN service like Cloudinary
    return `${this.src}?w=${targetWidth}&h=${targetHeight}&q=80&f=auto`;
  }
}

/**
 * Image Lazy Loading Directive
 */
@Directive({
  selector: '[appLazyLoad]'
})
export class LazyLoadDirective implements OnInit, OnDestroy {
  @Input('appLazyLoad') src!: string;
  
  private observer?: IntersectionObserver;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    this.setupIntersectionObserver();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupIntersectionObserver(): void {
    const options = {
      root: null,
      rootMargin: '50px',
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.loadImage();
          this.observer?.unobserve(entry.target);
        }
      });
    }, options);

    this.observer.observe(this.el.nativeElement);
  }

  private loadImage(): void {
    const img = this.el.nativeElement;
    img.src = this.src;
    img.classList.add('lazy-loaded');
  }
}

// ============================================================================
// PERFORMANCE MONITORING
// ============================================================================

/**
 * Performance Monitoring Service
 */
@Injectable({ providedIn: 'root' })
export class PerformanceMonitoringService {
  private metrics: PerformanceMetrics[] = [];
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.setupPerformanceObservers();
  }

  startMeasurement(name: string): void {
    performance.mark(`${name}-start`);
  }

  endMeasurement(name: string): number {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    
    const measure = performance.getEntriesByName(name, 'measure')[0];
    return measure ? measure.duration : 0;
  }

  measureComponentRender(componentName: string): void {
    this.startMeasurement(`${componentName}-render`);
    
    // Use requestAnimationFrame to measure after render
    requestAnimationFrame(() => {
      const duration = this.endMeasurement(`${componentName}-render`);
      console.log(`${componentName} rendered in ${duration.toFixed(2)}ms`);
    });
  }

  measureChangeDetection(): void {
    let cycleCount = 0;
    const startTime = performance.now();
    
    // Mock change detection measurement
    const measureCycle = () => {
      cycleCount++;
      if (cycleCount < 10) {
        setTimeout(measureCycle, 1);
      } else {
        const totalTime = performance.now() - startTime;
        console.log(`Change detection: ${cycleCount} cycles in ${totalTime.toFixed(2)}ms`);
      }
    };
    
    measureCycle();
  }

  getPerformanceMetrics(): PerformanceMetrics {
    const navigation = performance.getEntriesByType('navigation')[0] as any;
    
    return {
      loadTime: navigation ? navigation.loadEventEnd - navigation.fetchStart : 0,
      renderTime: this.getAverageRenderTime(),
      memoryUsage: this.getMemoryUsage(),
      bundleSize: this.getBundleSize(),
      changeDetectionCycles: this.getChangeDetectionCycles()
    };
  }

  private setupPerformanceObservers(): void {
    // Observe long tasks
    if ('PerformanceObserver' in window) {
      const longTaskObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          console.warn(`Long task detected: ${entry.duration.toFixed(2)}ms`);
        });
      });
      
      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
        this.observers.push(longTaskObserver);
      } catch (e) {
        console.log('Long task observer not supported');
      }
    }
  }

  private getAverageRenderTime(): number {
    const measures = performance.getEntriesByType('measure');
    const renderMeasures = measures.filter(m => m.name.indexOf('render') !== -1);
    
    if (renderMeasures.length === 0) return 0;
    
    const totalTime = renderMeasures.reduce((sum, measure) => sum + measure.duration, 0);
    return totalTime / renderMeasures.length;
  }

  private getMemoryUsage(): number {
    // Use performance.memory if available (Chrome)
    const memory = (performance as any).memory;
    return memory ? memory.usedJSHeapSize / 1024 / 1024 : 0; // MB
  }

  private getBundleSize(): number {
    // Estimate bundle size from resource entries
    const resources = performance.getEntriesByType('resource');
    const jsResources = resources.filter(r => r.name.indexOf('.js') !== -1);
    
    return jsResources.reduce((total, resource) => {
      return total + ((resource as any).transferSize || 0);
    }, 0) / 1024; // KB
  }

  private getChangeDetectionCycles(): number {
    // Mock implementation - in real app, integrate with Angular's profiler
    return Math.floor(Math.random() * 20) + 1;
  }

  destroy(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// ============================================================================
// USAGE EXAMPLES AND BEST PRACTICES
// ============================================================================

/**
 * Performance Optimization Examples
 */
export class PerformanceOptimizationExamples {
  constructor(
    private performanceService: PerformanceMonitoringService,
    private bundleService: BundleAnalysisService
  ) {}

  demonstrateOnPushStrategy(): void {
    console.log('=== OnPush Change Detection Strategy ===');
    
    // Create sample users
    const users: User[] = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        isActive: true,
        role: 'admin',
        lastLogin: new Date()
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        isActive: true,
        role: 'user',
        lastLogin: new Date()
      }
    ];

    // Demonstrate OnPush component usage
    const userListComponent = new OnPushUserListComponent();
    userListComponent.users = users;
    userListComponent.ngOnInit();

    console.log('OnPush components initialized with users');
  }

  demonstrateLazyLoading(): void {
    console.log('=== Lazy Loading Demonstration ===');
    
    // Simulate route navigation to lazy-loaded module
    const featureService = new FeatureService();
    
    featureService.loadAdvancedFeature().then(module => {
      console.log('Advanced feature module loaded:', module);
    });

    featureService.loadChartsLibrary().then(chartLib => {
      if (chartLib) {
        console.log('Charts library loaded:', chartLib);
      } else {
        console.log('Charts library not loaded (conditions not met)');
      }
    });
  }

  demonstrateVirtualScrolling(): void {
    console.log('=== Virtual Scrolling Demonstration ===');
    
    // Generate large dataset
    const items: ListItem[] = [];
    for (let index = 0; index < 10000; index++) {
      items.push({
        id: `item-${index}`,
        title: `Item ${index + 1}`,
        description: `Description for item ${index + 1}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        type: ['message', 'notification', 'alert'][index % 3] as any
      });
    }

    const virtualScrollComponent = new VirtualScrollListComponent();
    virtualScrollComponent.items = items;
    virtualScrollComponent.itemHeight = 60;
    virtualScrollComponent.containerHeight = 400;
    virtualScrollComponent.ngOnInit();

    console.log(`Virtual scroll initialized with ${items.length} items`);
    console.log(`Visible items: ${virtualScrollComponent.visibleItems.length}`);
  }

  demonstrateMemoryManagement(): void {
    console.log('=== Memory Management Demonstration ===');
    
    const dataService = new DataService();
    const memorySafeComponent = new MemorySafeComponent(dataService);
    
    memorySafeComponent.ngOnInit();
    memorySafeComponent.loadData();
    memorySafeComponent.startPolling();
    
    // Simulate component destruction
    setTimeout(() => {
      memorySafeComponent.ngOnDestroy();
      console.log('Component destroyed - all subscriptions cleaned up');
    }, 5000);
  }

  demonstratePerformanceMonitoring(): void {
    console.log('=== Performance Monitoring Demonstration ===');
    
    // Measure component render time
    this.performanceService.measureComponentRender('UserListComponent');
    
    // Measure change detection
    this.performanceService.measureChangeDetection();
    
    // Get overall metrics
    setTimeout(() => {
      const metrics = this.performanceService.getPerformanceMetrics();
      console.log('Performance Metrics:', metrics);
      
      const bundleMetrics = this.bundleService.getBundleMetrics();
      console.log('Bundle Metrics:', bundleMetrics);
    }, 2000);
  }

  demonstrateBundleOptimization(): void {
    console.log('=== Bundle Optimization Demonstration ===');
    
    // Measure module loading times
    this.bundleService.measureModuleLoad('UsersModule');
    this.bundleService.measureModuleLoad('ProductsModule');
    this.bundleService.measureModuleLoad('AdminModule');
    
    // Show tree shaking examples
    console.log('Tree-shakable utility A:', utilityA());
    console.log('Tree-shakable utility B:', utilityB(5));
    console.log('Tree-shakable utility C:', utilityC([
      { active: true, name: 'Item 1' },
      { active: false, name: 'Item 2' },
      { active: true, name: 'Item 3' }
    ]));
  }

  cleanup(): void {
    this.performanceService.destroy();
  }
}

/**
 * Interview Questions and Answers:
 * 
 * Q: What is OnPush change detection strategy and when should you use it?
 * A: OnPush only triggers change detection when input properties change or events occur.
 *    Use it for components with immutable data, performance-critical components,
 *    or when you want explicit control over change detection.
 * 
 * Q: How does lazy loading improve application performance?
 * A: Lazy loading reduces initial bundle size, improves first load time,
 *    loads features on-demand, and enables better code splitting.
 *    Use it for feature modules, admin sections, or rarely used components.
 * 
 * Q: What is virtual scrolling and when is it beneficial?
 * A: Virtual scrolling renders only visible items in large lists, reducing DOM nodes
 *    and memory usage. Use it for lists with 1000+ items, infinite scroll scenarios,
 *    or when performance is critical.
 * 
 * Q: How do you prevent memory leaks in Angular applications?
 * A: Use takeUntil with destroy subject, unsubscribe in ngOnDestroy,
 *    use async pipe, clear intervals/timeouts, complete subjects,
 *    and avoid circular references.
 * 
 * Q: What are the benefits of tree shaking?
 * A: Tree shaking removes unused code, reduces bundle size, improves load times,
 *    and enables better performance. Use named exports, avoid default exports,
 *    and import only what you need.
 * 
 * Q: How do you optimize images in Angular applications?
 * A: Use lazy loading, responsive images, proper formats (WebP),
 *    CDN optimization, placeholder images, and the Angular Image directive
 *    for automatic optimizations.
 */

// All exports are already declared above with their respective classes/services