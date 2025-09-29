// Angular Routing Configuration - Interview Example
// Demonstrates: Router setup, route guards, lazy loading, nested routes, route parameters

interface RouteData {
  title?: string;
  breadcrumb?: string;
  roles?: string[];
  requiresAuth?: boolean;
  preload?: boolean;
}

interface NavigationItem {
  path: string;
  label: string;
  icon?: string;
  children?: NavigationItem[];
  roles?: string[];
}

// Route Guard Interfaces
interface CanActivateGuard {
  canActivate(route: any, state: any): boolean | Promise<boolean>;
}

interface CanDeactivateGuard {
  canDeactivate(component: any, currentRoute: any, currentState: any, nextState: any): boolean | Promise<boolean>;
}

interface ResolveGuard {
  resolve(route: any, state: any): any | Promise<any>;
}

// Simulated Router Service
class MockRouter {
  private currentUrl = '/';
  private navigationHistory: string[] = ['/'];

  navigate(commands: any[], extras?: any): Promise<boolean> {
    const url = Array.isArray(commands) ? commands.join('/') : commands;
    console.log('Navigating to:', url, extras);
    
    this.currentUrl = url;
    this.navigationHistory.push(url);
    
    // Simulate navigation
    return Promise.resolve(true);
  }

  navigateByUrl(url: string, extras?: any): Promise<boolean> {
    console.log('Navigating by URL:', url, extras);
    this.currentUrl = url;
    this.navigationHistory.push(url);
    return Promise.resolve(true);
  }

  get url(): string {
    return this.currentUrl;
  }

  get history(): string[] {
    return [...this.navigationHistory];
  }
}

// Authentication Service (for guards)
class AuthService {
  private isAuthenticated = false;
  private userRoles: string[] = [];
  private currentUser: any = null;

  login(username: string, password: string): Promise<boolean> {
    console.log('Attempting login:', username);
    
    // Simulate authentication
    if (username === 'admin' && password === 'admin') {
      this.isAuthenticated = true;
      this.userRoles = ['admin', 'user'];
      this.currentUser = { id: 1, username: 'admin', roles: this.userRoles };
      return Promise.resolve(true);
    } else if (username === 'user' && password === 'user') {
      this.isAuthenticated = true;
      this.userRoles = ['user'];
      this.currentUser = { id: 2, username: 'user', roles: this.userRoles };
      return Promise.resolve(true);
    }
    
    return Promise.resolve(false);
  }

  logout(): void {
    this.isAuthenticated = false;
    this.userRoles = [];
    this.currentUser = null;
    console.log('User logged out');
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated;
  }

  hasRole(role: string): boolean {
    return this.userRoles.includes(role);
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.userRoles.includes(role));
  }

  getCurrentUser(): any {
    return this.currentUser;
  }
}

// Route Guards Implementation
class AuthGuard implements CanActivateGuard {
  constructor(private authService: AuthService, private router: MockRouter) {}

  canActivate(route: any, state: any): boolean | Promise<boolean> {
    console.log('AuthGuard: Checking authentication for route:', state.url);
    
    if (this.authService.isLoggedIn()) {
      console.log('AuthGuard: User is authenticated');
      return true;
    }
    
    console.log('AuthGuard: User not authenticated, redirecting to login');
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}

class RoleGuard implements CanActivateGuard {
  constructor(private authService: AuthService, private router: MockRouter) {}

  canActivate(route: any, state: any): boolean | Promise<boolean> {
    console.log('RoleGuard: Checking roles for route:', state.url);
    
    const requiredRoles = route.data?.roles || [];
    
    if (requiredRoles.length === 0) {
      console.log('RoleGuard: No roles required');
      return true;
    }
    
    if (!this.authService.isLoggedIn()) {
      console.log('RoleGuard: User not authenticated');
      this.router.navigate(['/login']);
      return false;
    }
    
    if (this.authService.hasAnyRole(requiredRoles)) {
      console.log('RoleGuard: User has required roles');
      return true;
    }
    
    console.log('RoleGuard: User does not have required roles');
    this.router.navigate(['/unauthorized']);
    return false;
  }
}

class CanDeactivateFormGuard implements CanDeactivateGuard {
  canDeactivate(
    component: any, 
    currentRoute: any, 
    currentState: any, 
    nextState: any
  ): boolean | Promise<boolean> {
    console.log('CanDeactivateFormGuard: Checking if component can be deactivated');
    
    if (component.hasUnsavedChanges && component.hasUnsavedChanges()) {
      console.log('CanDeactivateFormGuard: Component has unsaved changes');
      return confirm('You have unsaved changes. Are you sure you want to leave?');
    }
    
    console.log('CanDeactivateFormGuard: No unsaved changes');
    return true;
  }
}

class DataResolverGuard implements ResolveGuard {
  async resolve(route: any, state: any): Promise<any> {
    console.log('DataResolverGuard: Resolving data for route:', state.url);
    
    const id = route.params?.id;
    
    if (id) {
      // Simulate data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const data = {
        id: parseInt(id),
        title: `Item ${id}`,
        description: `Description for item ${id}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      console.log('DataResolverGuard: Data resolved:', data);
      return data;
    }
    
    return null;
  }
}

// Route Configuration
class RoutingConfig {
  private authService = new AuthService();
  private router = new MockRouter();
  
  // Guards
  private authGuard = new AuthGuard(this.authService, this.router);
  private roleGuard = new RoleGuard(this.authService, this.router);
  private canDeactivateGuard = new CanDeactivateFormGuard();
  private dataResolver = new DataResolverGuard();

  // Main route configuration
  getRoutes(): any[] {
    return [
      // Public routes
      {
        path: '',
        redirectTo: '/dashboard',
        pathMatch: 'full'
      },
      {
        path: 'login',
        component: 'LoginComponent',
        data: { title: 'Login', breadcrumb: 'Login' }
      },
      {
        path: 'register',
        component: 'RegisterComponent',
        data: { title: 'Register', breadcrumb: 'Register' }
      },
      {
        path: 'unauthorized',
        component: 'UnauthorizedComponent',
        data: { title: 'Unauthorized', breadcrumb: 'Unauthorized' }
      },
      
      // Protected routes
      {
        path: 'dashboard',
        component: 'DashboardComponent',
        canActivate: [this.authGuard],
        data: { title: 'Dashboard', breadcrumb: 'Dashboard', requiresAuth: true }
      },
      
      // User management (Admin only)
      {
        path: 'users',
        canActivate: [this.authGuard, this.roleGuard],
        data: { roles: ['admin'], title: 'User Management', breadcrumb: 'Users' },
        children: [
          {
            path: '',
            component: 'UserListComponent',
            data: { title: 'User List', breadcrumb: 'List' }
          },
          {
            path: 'create',
            component: 'UserCreateComponent',
            canDeactivate: [this.canDeactivateGuard],
            data: { title: 'Create User', breadcrumb: 'Create' }
          },
          {
            path: ':id',
            component: 'UserDetailComponent',
            resolve: { user: this.dataResolver },
            data: { title: 'User Details', breadcrumb: 'Details' }
          },
          {
            path: ':id/edit',
            component: 'UserEditComponent',
            canDeactivate: [this.canDeactivateGuard],
            resolve: { user: this.dataResolver },
            data: { title: 'Edit User', breadcrumb: 'Edit' }
          }
        ]
      },
      
      // Products (User and Admin)
      {
        path: 'products',
        canActivate: [this.authGuard],
        data: { title: 'Products', breadcrumb: 'Products' },
        children: [
          {
            path: '',
            component: 'ProductListComponent',
            data: { title: 'Product List', breadcrumb: 'List' }
          },
          {
            path: 'category/:categoryId',
            component: 'ProductCategoryComponent',
            data: { title: 'Products by Category', breadcrumb: 'Category' }
          },
          {
            path: ':id',
            component: 'ProductDetailComponent',
            resolve: { product: this.dataResolver },
            data: { title: 'Product Details', breadcrumb: 'Details' }
          }
        ]
      },
      
      // Profile (Authenticated users)
      {
        path: 'profile',
        canActivate: [this.authGuard],
        component: 'ProfileComponent',
        canDeactivate: [this.canDeactivateGuard],
        data: { title: 'Profile', breadcrumb: 'Profile' }
      },
      
      // Settings (Admin only)
      {
        path: 'settings',
        canActivate: [this.authGuard, this.roleGuard],
        data: { roles: ['admin'], title: 'Settings', breadcrumb: 'Settings' },
        children: [
          {
            path: '',
            redirectTo: 'general',
            pathMatch: 'full'
          },
          {
            path: 'general',
            component: 'GeneralSettingsComponent',
            data: { title: 'General Settings', breadcrumb: 'General' }
          },
          {
            path: 'security',
            component: 'SecuritySettingsComponent',
            data: { title: 'Security Settings', breadcrumb: 'Security' }
          },
          {
            path: 'notifications',
            component: 'NotificationSettingsComponent',
            data: { title: 'Notification Settings', breadcrumb: 'Notifications' }
          }
        ]
      },
      
      // Lazy loaded modules (simulated - in real app these would be actual modules)
      {
        path: 'reports',
        // loadChildren: () => import('./reports/reports.module').then(m => m.ReportsModule),
        component: 'ReportsComponent', // Simulated component
        canActivate: [this.authGuard, this.roleGuard],
        data: { roles: ['admin'], preload: true, title: 'Reports', breadcrumb: 'Reports' }
      },
      {
        path: 'analytics',
        // loadChildren: () => import('./analytics/analytics.module').then(m => m.AnalyticsModule),
        component: 'AnalyticsComponent', // Simulated component
        canActivate: [this.authGuard, this.roleGuard],
        data: { roles: ['admin'], preload: false, title: 'Analytics', breadcrumb: 'Analytics' }
      },
      
      // Wildcard route (404)
      {
        path: '**',
        component: 'NotFoundComponent',
        data: { title: 'Page Not Found', breadcrumb: '404' }
      }
    ];
  }

  // Navigation menu configuration
  getNavigationItems(): NavigationItem[] {
    return [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: 'dashboard'
      },
      {
        path: '/products',
        label: 'Products',
        icon: 'inventory',
        children: [
          { path: '/products', label: 'All Products' },
          { path: '/products/category/electronics', label: 'Electronics' },
          { path: '/products/category/clothing', label: 'Clothing' },
          { path: '/products/category/books', label: 'Books' }
        ]
      },
      {
        path: '/users',
        label: 'User Management',
        icon: 'people',
        roles: ['admin'],
        children: [
          { path: '/users', label: 'All Users' },
          { path: '/users/create', label: 'Create User' }
        ]
      },
      {
        path: '/reports',
        label: 'Reports',
        icon: 'assessment',
        roles: ['admin']
      },
      {
        path: '/analytics',
        label: 'Analytics',
        icon: 'analytics',
        roles: ['admin']
      },
      {
        path: '/settings',
        label: 'Settings',
        icon: 'settings',
        roles: ['admin'],
        children: [
          { path: '/settings/general', label: 'General' },
          { path: '/settings/security', label: 'Security' },
          { path: '/settings/notifications', label: 'Notifications' }
        ]
      },
      {
        path: '/profile',
        label: 'Profile',
        icon: 'person'
      }
    ];
  }

  // Route utilities
  getRouteTitle(url: string): string {
    const route = this.findRouteByUrl(url);
    return route?.data?.title || 'Application';
  }

  getBreadcrumbs(url: string): { label: string; url: string }[] {
    const segments = url.split('/').filter(segment => segment);
    const breadcrumbs: { label: string; url: string }[] = [];
    let currentUrl = '';

    segments.forEach(segment => {
      currentUrl += `/${segment}`;
      const route = this.findRouteByUrl(currentUrl);
      
      if (route?.data?.breadcrumb) {
        breadcrumbs.push({
          label: route.data.breadcrumb,
          url: currentUrl
        });
      }
    });

    return breadcrumbs;
  }

  private findRouteByUrl(url: string): any {
    const routes = this.getRoutes();
    return this.searchRoutes(routes, url);
  }

  private searchRoutes(routes: any[], url: string): any {
    for (const route of routes) {
      if (route.path === url || route.path === url.substring(1)) {
        return route;
      }
      
      if (route.children) {
        const childRoute = this.searchRoutes(route.children, url);
        if (childRoute) return childRoute;
      }
    }
    return null;
  }

  // Route parameter utilities
  extractRouteParams(url: string, routePath: string): { [key: string]: string } {
    const urlSegments = url.split('/').filter(s => s);
    const pathSegments = routePath.split('/').filter(s => s);
    const params: { [key: string]: string } = {};

    pathSegments.forEach((segment, index) => {
      if (segment.startsWith(':')) {
        const paramName = segment.substring(1);
        params[paramName] = urlSegments[index] || '';
      }
    });

    return params;
  }

  // Query parameter utilities
  parseQueryParams(url: string): { [key: string]: string } {
    const queryString = url.split('?')[1];
    const params: { [key: string]: string } = {};

    if (queryString) {
      queryString.split('&').forEach(param => {
        const [key, value] = param.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(value || '');
      });
    }

    return params;
  }

  buildUrlWithParams(path: string, params?: { [key: string]: any }, queryParams?: { [key: string]: any }): string {
    let url = path;

    // Replace route parameters
    if (params) {
      Object.keys(params).forEach(key => {
        url = url.replace(`:${key}`, params[key].toString());
      });
    }

    // Add query parameters
    if (queryParams) {
      const queryString = Object.keys(queryParams)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(queryParams[key])}`)
        .join('&');
      
      if (queryString) {
        url += `?${queryString}`;
      }
    }

    return url;
  }

  // Navigation helpers
  canNavigateToRoute(path: string): boolean {
    const route = this.findRouteByUrl(path);
    
    if (!route) return false;
    
    // Check authentication
    if (route.data?.requiresAuth && !this.authService.isLoggedIn()) {
      return false;
    }
    
    // Check roles
    if (route.data?.roles && !this.authService.hasAnyRole(route.data.roles)) {
      return false;
    }
    
    return true;
  }

  getFilteredNavigationItems(): NavigationItem[] {
    return this.getNavigationItems().filter(item => {
      // Check if user has required roles
      if (item.roles && !this.authService.hasAnyRole(item.roles)) {
        return false;
      }
      
      // Filter children based on roles
      if (item.children) {
        item.children = item.children.filter(child => {
          return !child.roles || this.authService.hasAnyRole(child.roles);
        });
      }
      
      return true;
    });
  }

  // Route preloading strategy
  shouldPreloadRoute(route: any): boolean {
    return route.data?.preload === true;
  }

  // Route animation configuration
  getRouteAnimation(url: string): string {
    if (url.includes('/login') || url.includes('/register')) {
      return 'slideInFromRight';
    } else if (url.includes('/dashboard')) {
      return 'fadeIn';
    } else if (url.includes('/users') || url.includes('/products')) {
      return 'slideInFromLeft';
    } else if (url.includes('/settings')) {
      return 'slideInFromBottom';
    }
    
    return 'fadeIn';
  }
}

// Navigation Service
class NavigationService {
  private routingConfig = new RoutingConfig();
  private router = new MockRouter();
  private navigationHistory: string[] = [];

  constructor() {}

  // Navigation methods
  async navigateTo(path: string, params?: any, queryParams?: any): Promise<boolean> {
    const url = this.routingConfig.buildUrlWithParams(path, params, queryParams);
    
    if (!this.routingConfig.canNavigateToRoute(path)) {
      console.warn('Navigation denied to:', path);
      return false;
    }

    console.log('Navigating to:', url);
    this.navigationHistory.push(url);
    return await this.router.navigate([url]);
  }

  async navigateToUser(userId: number): Promise<boolean> {
    return await this.navigateTo('/users/:id', { id: userId });
  }

  async navigateToProduct(productId: number, categoryId?: number): Promise<boolean> {
    const queryParams = categoryId ? { category: categoryId } : undefined;
    return await this.navigateTo('/products/:id', { id: productId }, queryParams);
  }

  async navigateToProductCategory(categoryId: number): Promise<boolean> {
    return await this.navigateTo('/products/category/:categoryId', { categoryId });
  }

  // Navigation utilities
  goBack(): void {
    if (this.navigationHistory.length > 1) {
      this.navigationHistory.pop(); // Remove current
      const previousUrl = this.navigationHistory[this.navigationHistory.length - 1];
      this.router.navigateByUrl(previousUrl);
    }
  }

  goHome(): Promise<boolean> {
    return this.navigateTo('/dashboard');
  }

  getCurrentUrl(): string {
    return this.router.url;
  }

  getNavigationHistory(): string[] {
    return [...this.navigationHistory];
  }

  // Breadcrumb service
  getCurrentBreadcrumbs(): { label: string; url: string }[] {
    return this.routingConfig.getBreadcrumbs(this.getCurrentUrl());
  }

  // Menu service
  getNavigationMenu(): NavigationItem[] {
    return this.routingConfig.getFilteredNavigationItems();
  }

  // Route information
  getCurrentRouteTitle(): string {
    return this.routingConfig.getRouteTitle(this.getCurrentUrl());
  }

  getCurrentRouteParams(): { [key: string]: string } {
    const url = this.getCurrentUrl();
    const queryParams = this.routingConfig.parseQueryParams(url);
    return queryParams;
  }

  // Route guards testing
  async testRouteAccess(path: string): Promise<{ canAccess: boolean; reason?: string }> {
    if (!this.routingConfig.canNavigateToRoute(path)) {
      return {
        canAccess: false,
        reason: 'Insufficient permissions or not authenticated'
      };
    }

    return { canAccess: true };
  }
}

export {
  RoutingConfig,
  NavigationService,
  AuthService,
  AuthGuard,
  RoleGuard,
  CanDeactivateFormGuard,
  DataResolverGuard,
  NavigationItem,
  RouteData,
  CanActivateGuard,
  CanDeactivateGuard,
  ResolveGuard
};