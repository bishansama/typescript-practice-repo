// Navigation Component - Angular Interview Example
// Demonstrates: Router usage, navigation menus, breadcrumbs, route parameters, guards

import { 
  NavigationService, 
  AuthService, 
  NavigationItem, 
  RoutingConfig 
} from './routing-config';

interface BreadcrumbItem {
  label: string;
  url: string;
  active: boolean;
}

interface RouteInfo {
  title: string;
  url: string;
  params: { [key: string]: string };
  queryParams: { [key: string]: string };
  canNavigateBack: boolean;
}

interface NavigationState {
  isMenuOpen: boolean;
  activeMenuItem: string;
  breadcrumbs: BreadcrumbItem[];
  currentRoute: RouteInfo;
  navigationHistory: string[];
  isAuthenticated: boolean;
  userRoles: string[];
}

class NavigationComponent {
  // Services
  private navigationService = new NavigationService();
  private authService = new AuthService();
  private routingConfig = new RoutingConfig();

  // Component state
  state: NavigationState = {
    isMenuOpen: false,
    activeMenuItem: '',
    breadcrumbs: [],
    currentRoute: {
      title: '',
      url: '',
      params: {},
      queryParams: {},
      canNavigateBack: false
    },
    navigationHistory: [],
    isAuthenticated: false,
    userRoles: []
  };

  // Navigation menu items
  navigationItems: NavigationItem[] = [];

  // User menu items
  userMenuItems = [
    { label: 'Profile', path: '/profile', icon: 'person' },
    { label: 'Settings', path: '/settings', icon: 'settings', roles: ['admin'] },
    { label: 'Logout', action: 'logout', icon: 'logout' }
  ];

  constructor() {}

  ngOnInit(): void {
    console.log('NavigationComponent initialized');
    this.initializeNavigation();
    this.updateNavigationState();
  }

  // Initialization
  private initializeNavigation(): void {
    this.updateAuthenticationState();
    this.loadNavigationItems();
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
  }

  private updateAuthenticationState(): void {
    this.state.isAuthenticated = this.authService.isLoggedIn();
    const currentUser = this.authService.getCurrentUser();
    this.state.userRoles = currentUser?.roles || [];
    
    console.log('Authentication state:', {
      isAuthenticated: this.state.isAuthenticated,
      roles: this.state.userRoles
    });
  }

  private loadNavigationItems(): void {
    this.navigationItems = this.navigationService.getNavigationMenu();
    console.log('Navigation items loaded:', this.navigationItems);
  }

  private updateCurrentRoute(): void {
    const currentUrl = this.navigationService.getCurrentUrl();
    const title = this.navigationService.getCurrentRouteTitle();
    const params = this.navigationService.getCurrentRouteParams();
    
    this.state.currentRoute = {
      title,
      url: currentUrl,
      params: this.extractRouteParams(currentUrl),
      queryParams: params,
      canNavigateBack: this.navigationService.getNavigationHistory().length > 1
    };

    this.state.activeMenuItem = this.findActiveMenuItem(currentUrl);
    
    console.log('Current route updated:', this.state.currentRoute);
  }

  private updateBreadcrumbs(): void {
    const breadcrumbs = this.navigationService.getCurrentBreadcrumbs();
    
    this.state.breadcrumbs = breadcrumbs.map((breadcrumb, index) => ({
      ...breadcrumb,
      active: index === breadcrumbs.length - 1
    }));
    
    console.log('Breadcrumbs updated:', this.state.breadcrumbs);
  }

  private updateNavigationState(): void {
    this.state.navigationHistory = this.navigationService.getNavigationHistory();
  }

  // Navigation methods
  async navigateToRoute(path: string, params?: any, queryParams?: any): Promise<void> {
    try {
      console.log('Navigating to route:', { path, params, queryParams });
      
      const success = await this.navigationService.navigateTo(path, params, queryParams);
      
      if (success) {
        this.updateCurrentRoute();
        this.updateBreadcrumbs();
        this.updateNavigationState();
        this.closeMenu();
        console.log('Navigation successful');
      } else {
        console.warn('Navigation failed');
        this.showNavigationError('Navigation failed. Please check your permissions.');
      }
    } catch (error) {
      console.error('Navigation error:', error);
      this.showNavigationError('An error occurred during navigation.');
    }
  }

  async navigateToMenuItem(item: NavigationItem): Promise<void> {
    if (item.children && item.children.length > 0) {
      // Toggle submenu for items with children
      this.toggleSubmenu(item.path);
      return;
    }

    await this.navigateToRoute(item.path);
  }

  async navigateToBreadcrumb(breadcrumb: BreadcrumbItem): Promise<void> {
    if (!breadcrumb.active) {
      await this.navigateToRoute(breadcrumb.url);
    }
  }

  // Specific navigation methods
  async navigateToUser(userId: number): Promise<void> {
    await this.navigationService.navigateToUser(userId);
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
  }

  async navigateToProduct(productId: number, categoryId?: number): Promise<void> {
    await this.navigationService.navigateToProduct(productId, categoryId);
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
  }

  async navigateToProductCategory(categoryId: number): Promise<void> {
    await this.navigationService.navigateToProductCategory(categoryId);
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
  }

  // Navigation controls
  goBack(): void {
    console.log('Going back');
    this.navigationService.goBack();
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
    this.updateNavigationState();
  }

  async goHome(): Promise<void> {
    console.log('Going home');
    await this.navigationService.goHome();
    this.updateCurrentRoute();
    this.updateBreadcrumbs();
    this.updateNavigationState();
  }

  // Menu controls
  toggleMenu(): void {
    this.state.isMenuOpen = !this.state.isMenuOpen;
    console.log('Menu toggled:', this.state.isMenuOpen);
  }

  closeMenu(): void {
    this.state.isMenuOpen = false;
  }

  openMenu(): void {
    this.state.isMenuOpen = true;
  }

  toggleSubmenu(path: string): void {
    // Toggle submenu logic would go here
    console.log('Toggling submenu for:', path);
  }

  // Authentication actions
  async login(username: string, password: string): Promise<void> {
    try {
      console.log('Attempting login:', username);
      
      const success = await this.authService.login(username, password);
      
      if (success) {
        console.log('Login successful');
        this.updateAuthenticationState();
        this.loadNavigationItems();
        await this.goHome();
        this.showSuccessMessage('Login successful');
      } else {
        console.warn('Login failed');
        this.showNavigationError('Invalid username or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showNavigationError('An error occurred during login');
    }
  }

  logout(): void {
    console.log('Logging out');
    this.authService.logout();
    this.updateAuthenticationState();
    this.loadNavigationItems();
    this.navigateToRoute('/login');
    this.showSuccessMessage('Logged out successfully');
  }

  // User menu actions
  async handleUserMenuAction(action: string): Promise<void> {
    switch (action) {
      case 'logout':
        this.logout();
        break;
      default:
        console.log('Unknown user menu action:', action);
    }
  }

  // Route testing and validation
  async testRouteAccess(path: string): Promise<void> {
    const result = await this.navigationService.testRouteAccess(path);
    
    if (result.canAccess) {
      console.log(`Access granted to ${path}`);
      this.showSuccessMessage(`You can access ${path}`);
    } else {
      console.log(`Access denied to ${path}: ${result.reason}`);
      this.showNavigationError(`Access denied: ${result.reason}`);
    }
  }

  // Route information helpers
  private extractRouteParams(url: string): { [key: string]: string } {
    const segments = url.split('/').filter(s => s);
    const params: { [key: string]: string } = {};
    
    // Simple parameter extraction (in real app, this would be more sophisticated)
    segments.forEach((segment, index) => {
      if (segment.match(/^\d+$/)) {
        // If segment is numeric, it's likely an ID parameter
        const prevSegment = segments[index - 1];
        if (prevSegment) {
          params[`${prevSegment}Id`] = segment;
        }
      }
    });
    
    return params;
  }

  private findActiveMenuItem(currentUrl: string): string {
    // Find the navigation item that matches the current URL
    for (const item of this.navigationItems) {
      if (currentUrl.startsWith(item.path)) {
        return item.path;
      }
      
      if (item.children) {
        for (const child of item.children) {
          if (currentUrl.startsWith(child.path)) {
            return item.path;
          }
        }
      }
    }
    
    return '';
  }

  // Utility methods
  isMenuItemActive(item: NavigationItem): boolean {
    return this.state.activeMenuItem === item.path;
  }

  isMenuItemVisible(item: NavigationItem): boolean {
    if (!item.roles || item.roles.length === 0) {
      return true;
    }
    
    return this.state.userRoles.some(role => item.roles!.includes(role));
  }

  hasSubmenu(item: NavigationItem): boolean {
    return !!(item.children && item.children.length > 0);
  }

  getVisibleChildren(item: NavigationItem): NavigationItem[] {
    if (!item.children) return [];
    
    return item.children.filter(child => this.isMenuItemVisible(child));
  }

  // Route parameter helpers
  getRouteParam(paramName: string): string {
    return this.state.currentRoute.params[paramName] || '';
  }

  getQueryParam(paramName: string): string {
    return this.state.currentRoute.queryParams[paramName] || '';
  }

  hasRouteParam(paramName: string): boolean {
    return paramName in this.state.currentRoute.params;
  }

  hasQueryParam(paramName: string): boolean {
    return paramName in this.state.currentRoute.queryParams;
  }

  // Navigation history
  getNavigationHistory(): string[] {
    return this.state.navigationHistory;
  }

  canGoBack(): boolean {
    return this.state.currentRoute.canNavigateBack;
  }

  getPreviousRoute(): string {
    const history = this.state.navigationHistory;
    return history.length > 1 ? history[history.length - 2] : '';
  }

  // Message handling
  private showNavigationError(message: string): void {
    console.error('Navigation error:', message);
    // In real app, this would show a toast or modal
    alert(`Error: ${message}`);
  }

  private showSuccessMessage(message: string): void {
    console.log('Success:', message);
    // In real app, this would show a toast or modal
    // alert(`Success: ${message}`);
  }

  // Demo methods for testing
  async demoNavigation(): Promise<void> {
    console.log('Starting navigation demo...');
    
    // Test login
    await this.login('admin', 'admin');
    
    // Navigate through different routes
    await this.navigateToRoute('/dashboard');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await this.navigateToRoute('/users');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await this.navigateToUser(1);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await this.navigateToRoute('/products');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await this.navigateToProduct(1, 2);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test going back
    this.goBack();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Go home
    await this.goHome();
    
    console.log('Navigation demo completed');
  }

  async testRouteGuards(): Promise<void> {
    console.log('Testing route guards...');
    
    // Test without authentication
    this.authService.logout();
    await this.testRouteAccess('/users');
    await this.testRouteAccess('/dashboard');
    
    // Test with user role
    await this.login('user', 'user');
    await this.testRouteAccess('/dashboard');
    await this.testRouteAccess('/users'); // Should fail - admin only
    
    // Test with admin role
    await this.login('admin', 'admin');
    await this.testRouteAccess('/users'); // Should succeed
    await this.testRouteAccess('/settings'); // Should succeed
    
    console.log('Route guard testing completed');
  }

  // Getters for template
  get currentPageTitle(): string {
    return this.state.currentRoute.title;
  }

  get currentUrl(): string {
    return this.state.currentRoute.url;
  }

  get isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  get currentUser(): any {
    return this.authService.getCurrentUser();
  }

  get visibleNavigationItems(): NavigationItem[] {
    return this.navigationItems.filter(item => this.isMenuItemVisible(item));
  }

  get visibleUserMenuItems(): any[] {
    return this.userMenuItems.filter(item => 
      !item.roles || this.state.userRoles.some(role => item.roles!.includes(role))
    );
  }
}

// Template simulation
const template = `
<div class="navigation-container">
  <!-- Top Navigation Bar -->
  <nav class="top-nav">
    <div class="nav-brand">
      <button class="menu-toggle" (click)="toggleMenu()" *ngIf="isAuthenticated">
        <span class="hamburger"></span>
      </button>
      <h1>Angular App</h1>
    </div>

    <!-- Breadcrumbs -->
    <div class="breadcrumbs" *ngIf="state.breadcrumbs.length > 0">
      <span *ngFor="let breadcrumb of state.breadcrumbs; let last = last">
        <a *ngIf="!breadcrumb.active" 
           (click)="navigateToBreadcrumb(breadcrumb)"
           class="breadcrumb-link">
          {{ breadcrumb.label }}
        </a>
        <span *ngIf="breadcrumb.active" class="breadcrumb-active">
          {{ breadcrumb.label }}
        </span>
        <span *ngIf="!last" class="breadcrumb-separator"> / </span>
      </span>
    </div>

    <!-- User Menu -->
    <div class="user-menu" *ngIf="isAuthenticated">
      <div class="user-info">
        <span>{{ currentUser?.username }}</span>
        <div class="user-dropdown">
          <div *ngFor="let item of visibleUserMenuItems" 
               class="user-menu-item"
               (click)="item.action ? handleUserMenuAction(item.action) : navigateToRoute(item.path)">
            <span class="icon">{{ item.icon }}</span>
            {{ item.label }}
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation Controls -->
    <div class="nav-controls" *ngIf="isAuthenticated">
      <button (click)="goBack()" [disabled]="!canGoBack()" title="Go Back">
        ← Back
      </button>
      <button (click)="goHome()" title="Go Home">
        🏠 Home
      </button>
    </div>
  </nav>

  <!-- Side Navigation Menu -->
  <aside class="side-nav" [class.open]="state.isMenuOpen" *ngIf="isAuthenticated">
    <div class="nav-header">
      <h2>Navigation</h2>
      <button class="close-menu" (click)="closeMenu()">×</button>
    </div>

    <ul class="nav-menu">
      <li *ngFor="let item of visibleNavigationItems" 
          class="nav-item"
          [class.active]="isMenuItemActive(item)">
        
        <a class="nav-link" 
           (click)="navigateToMenuItem(item)"
           [class.has-submenu]="hasSubmenu(item)">
          <span class="nav-icon" *ngIf="item.icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
          <span class="submenu-arrow" *ngIf="hasSubmenu(item)">▼</span>
        </a>

        <!-- Submenu -->
        <ul class="nav-submenu" *ngIf="hasSubmenu(item) && isMenuItemActive(item)">
          <li *ngFor="let child of getVisibleChildren(item)" class="nav-subitem">
            <a class="nav-sublink" (click)="navigateToRoute(child.path)">
              {{ child.label }}
            </a>
          </li>
        </ul>
      </li>
    </ul>

    <!-- Navigation Info -->
    <div class="nav-info">
      <h4>Current Route</h4>
      <p><strong>Title:</strong> {{ currentPageTitle }}</p>
      <p><strong>URL:</strong> {{ currentUrl }}</p>
      <p><strong>Params:</strong> {{ state.currentRoute.params | json }}</p>
      <p><strong>Query:</strong> {{ state.currentRoute.queryParams | json }}</p>
    </div>

    <!-- Demo Controls -->
    <div class="demo-controls">
      <h4>Demo & Testing</h4>
      <button (click)="demoNavigation()">Run Navigation Demo</button>
      <button (click)="testRouteGuards()">Test Route Guards</button>
      
      <h5>Quick Navigation</h5>
      <button (click)="navigateToUser(1)">User #1</button>
      <button (click)="navigateToProduct(1)">Product #1</button>
      <button (click)="navigateToProductCategory(1)">Category #1</button>
      
      <h5>Route Testing</h5>
      <button (click)="testRouteAccess('/users')">Test /users Access</button>
      <button (click)="testRouteAccess('/settings')">Test /settings Access</button>
    </div>
  </aside>

  <!-- Main Content Area -->
  <main class="main-content" [class.menu-open]="state.isMenuOpen">
    <!-- Page Header -->
    <header class="page-header">
      <h1>{{ currentPageTitle }}</h1>
      <div class="page-actions">
        <span class="route-info">{{ currentUrl }}</span>
      </div>
    </header>

    <!-- Login Form (if not authenticated) -->
    <div class="login-form" *ngIf="!isAuthenticated">
      <h2>Login Required</h2>
      <div class="login-options">
        <button (click)="login('admin', 'admin')">Login as Admin</button>
        <button (click)="login('user', 'user')">Login as User</button>
      </div>
    </div>

    <!-- Navigation History -->
    <div class="navigation-history" *ngIf="isAuthenticated">
      <h3>Navigation History</h3>
      <ol>
        <li *ngFor="let url of getNavigationHistory(); let i = index"
            [class.current]="i === getNavigationHistory().length - 1">
          {{ url }}
        </li>
      </ol>
    </div>

    <!-- Route Parameters Display -->
    <div class="route-params" *ngIf="isAuthenticated">
      <h3>Current Route Information</h3>
      <div class="param-grid">
        <div class="param-section">
          <h4>Route Parameters</h4>
          <div *ngFor="let param of state.currentRoute.params | keyvalue">
            <strong>{{ param.key }}:</strong> {{ param.value }}
          </div>
          <div *ngIf="(state.currentRoute.params | keyvalue).length === 0">
            No route parameters
          </div>
        </div>
        
        <div class="param-section">
          <h4>Query Parameters</h4>
          <div *ngFor="let param of state.currentRoute.queryParams | keyvalue">
            <strong>{{ param.key }}:</strong> {{ param.value }}
          </div>
          <div *ngIf="(state.currentRoute.queryParams | keyvalue).length === 0">
            No query parameters
          </div>
        </div>
      </div>
    </div>
  </main>

  <!-- Menu Overlay -->
  <div class="menu-overlay" 
       *ngIf="state.isMenuOpen" 
       (click)="closeMenu()"></div>
</div>
`;

// Styles simulation
const styles = `
.navigation-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: Arial, sans-serif;
}

.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background-color: #2c3e50;
  color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.menu-toggle {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 5px;
}

.hamburger {
  display: block;
  width: 20px;
  height: 2px;
  background: white;
  position: relative;
}

.hamburger::before,
.hamburger::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 2px;
  background: white;
}

.hamburger::before { top: -6px; }
.hamburger::after { top: 6px; }

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.breadcrumb-link {
  color: #ecf0f1;
  cursor: pointer;
  text-decoration: underline;
}

.breadcrumb-active {
  color: white;
  font-weight: bold;
}

.breadcrumb-separator {
  color: #bdc3c7;
}

.user-menu {
  position: relative;
}

.user-info {
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  background-color: rgba(255,255,255,0.1);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  color: black;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  min-width: 150px;
  z-index: 1000;
}

.user-menu-item {
  padding: 10px 15px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
}

.user-menu-item:hover {
  background-color: #f8f9fa;
}

.nav-controls {
  display: flex;
  gap: 10px;
}

.nav-controls button {
  padding: 5px 10px;
  background-color: rgba(255,255,255,0.1);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.nav-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.side-nav {
  position: fixed;
  left: -300px;
  top: 0;
  width: 300px;
  height: 100vh;
  background-color: #34495e;
  color: white;
  transition: left 0.3s ease;
  z-index: 1000;
  overflow-y: auto;
}

.side-nav.open {
  left: 0;
}

.nav-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #2c3e50;
}

.close-menu {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
}

.nav-menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  border-bottom: 1px solid #2c3e50;
}

.nav-item.active {
  background-color: #2c3e50;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  color: white;
  text-decoration: none;
  cursor: pointer;
}

.nav-link:hover {
  background-color: rgba(255,255,255,0.1);
}

.nav-icon {
  margin-right: 10px;
  width: 20px;
}

.nav-label {
  flex: 1;
}

.submenu-arrow {
  font-size: 12px;
}

.nav-submenu {
  list-style: none;
  padding: 0;
  margin: 0;
  background-color: #2c3e50;
}

.nav-subitem {
  border-bottom: 1px solid #34495e;
}

.nav-sublink {
  display: block;
  padding: 10px 20px 10px 50px;
  color: #bdc3c7;
  text-decoration: none;
  cursor: pointer;
}

.nav-sublink:hover {
  background-color: rgba(255,255,255,0.1);
  color: white;
}

.nav-info,
.demo-controls {
  padding: 20px;
  border-top: 1px solid #2c3e50;
  font-size: 12px;
}

.demo-controls button {
  display: block;
  width: 100%;
  margin-bottom: 5px;
  padding: 8px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.demo-controls button:hover {
  background-color: #2980b9;
}

.main-content {
  flex: 1;
  padding: 20px;
  margin-left: 0;
  transition: margin-left 0.3s ease;
  overflow-y: auto;
}

.main-content.menu-open {
  margin-left: 300px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.route-info {
  font-size: 14px;
  color: #666;
  font-family: monospace;
}

.login-form {
  text-align: center;
  padding: 50px;
}

.login-options {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-top: 20px;
}

.login-options button {
  padding: 10px 20px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.navigation-history {
  margin-bottom: 30px;
}

.navigation-history ol {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
}

.navigation-history li.current {
  font-weight: bold;
  color: #3498db;
}

.route-params {
  background-color: #f8f9fa;
  padding: 20px;
  border-radius: 4px;
}

.param-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 15px;
}

.param-section {
  background-color: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0,0,0,0.5);
  z-index: 999;
}

@media (max-width: 768px) {
  .main-content.menu-open {
    margin-left: 0;
  }
  
  .param-grid {
    grid-template-columns: 1fr;
  }
  
  .breadcrumbs {
    display: none;
  }
}
`;

export { 
  NavigationComponent,
  NavigationState,
  RouteInfo,
  BreadcrumbItem,
  template,
  styles 
};