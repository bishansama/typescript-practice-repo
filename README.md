# Angular Interview Practice Repository

A comprehensive collection of Angular examples and patterns commonly asked about in technical interviews. This repository covers everything from basic components to advanced performance optimization techniques.

## 📚 Table of Contents

1. [Basic Components and Templates](#1-basic-components-and-templates)
2. [Data Binding and Event Handling](#2-data-binding-and-event-handling)
3. [Services and Dependency Injection](#3-services-and-dependency-injection)
4. [Forms (Template-driven and Reactive)](#4-forms-template-driven-and-reactive)
5. [Routing and Navigation](#5-routing-and-navigation)
6. [RxJS Observables and Operators](#6-rxjs-observables-and-operators)
7. [Custom Directives and Pipes](#7-custom-directives-and-pipes)
8. [TypeScript Advanced Concepts](#8-typescript-advanced-concepts)
9. [State Management](#9-state-management)
10. [Performance Optimization](#10-performance-optimization)

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Basic understanding of TypeScript and Angular concepts

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd angular-practice-repo

# Install dependencies (if you want to run in a real Angular project)
npm install

# Or simply browse the TypeScript files for learning
```

### Usage

Each folder contains standalone TypeScript files with comprehensive examples. You can:

1. **Study the code**: Each file is self-contained with detailed comments
2. **Copy examples**: Use the patterns in your own projects
3. **Practice interviews**: Review the interview questions at the end of each file
4. **Run in Angular**: Integrate the examples into a real Angular application

## 📁 Detailed Content Overview

### 1. Basic Components and Templates

**File**: `1-basic-components/component-examples.ts`

**What you'll learn**:
- Component lifecycle hooks (ngOnInit, ngOnDestroy, etc.)
- Template syntax and interpolation
- Property and event binding
- Component communication (@Input, @Output)
- ViewChild and ContentChild
- Template reference variables

**Key Examples**:
```typescript
// Component with lifecycle hooks
@Component({
  selector: 'app-user-profile',
  template: `
    <div class="user-profile">
      <h2>{{ user.name }}</h2>
      <p>{{ user.email }}</p>
    </div>
  `
})
export class UserProfileComponent implements OnInit, OnDestroy {
  @Input() user!: User;
  @Output() userUpdated = new EventEmitter<User>();
  
  ngOnInit() {
    console.log('Component initialized');
  }
  
  ngOnDestroy() {
    console.log('Component destroyed');
  }
}
```

**Interview Topics Covered**:
- Component lifecycle sequence
- When to use each lifecycle hook
- Parent-child communication patterns
- Template syntax best practices

### 2. Data Binding and Event Handling

**File**: `2-data-binding/binding-examples.ts`

**What you'll learn**:
- Interpolation and property binding
- Event binding and custom events
- Two-way data binding
- Template reference variables
- Safe navigation operator
- Async pipe usage

**Key Examples**:
```typescript
// Two-way data binding example
@Component({
  template: `
    <input [(ngModel)]="searchTerm" placeholder="Search...">
    <p>You searched for: {{ searchTerm }}</p>
    
    <!-- Event binding -->
    <button (click)="onSearch()">Search</button>
    
    <!-- Property binding -->
    <img [src]="imageUrl" [alt]="imageAlt">
    
    <!-- Safe navigation -->
    <p>{{ user?.profile?.bio }}</p>
  `
})
export class DataBindingComponent {
  searchTerm = '';
  imageUrl = '/assets/logo.png';
  user?: User;
  
  onSearch() {
    console.log('Searching for:', this.searchTerm);
  }
}
```

**Interview Topics Covered**:
- Difference between property and attribute binding
- Event binding vs template statements
- When to use two-way binding
- Performance implications of different binding types

### 3. Services and Dependency Injection

**File**: `3-services-di/service-examples.ts`

**What you'll learn**:
- Creating and injecting services
- Service hierarchies and providers
- Singleton vs instance services
- HTTP client usage
- Error handling in services
- Service testing patterns

**Key Examples**:
```typescript
// Service with HTTP operations
@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = 'https://api.example.com/users';
  
  constructor(private http: HttpClient) {}
  
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }
  
  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => new Error('Something went wrong'));
  }
}
```

**Interview Topics Covered**:
- Dependency injection principles
- Service lifecycle and scoping
- HTTP interceptors
- Error handling strategies
- Testing services with mocks

### 4. Forms (Template-driven and Reactive)

**File**: `4-forms/form-examples.ts`

**What you'll learn**:
- Template-driven forms with ngModel
- Reactive forms with FormBuilder
- Form validation (built-in and custom)
- Dynamic form controls
- Form arrays and nested forms
- Cross-field validation

**Key Examples**:
```typescript
// Reactive form with validation
@Component({
  template: `
    <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
      <input formControlName="email" placeholder="Email">
      <div *ngIf="userForm.get('email')?.errors?.['required']">
        Email is required
      </div>
      
      <input formControlName="password" type="password">
      <div *ngIf="userForm.get('password')?.errors?.['minlength']">
        Password must be at least 8 characters
      </div>
      
      <button type="submit" [disabled]="userForm.invalid">
        Submit
      </button>
    </form>
  `
})
export class ReactiveFormComponent {
  userForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });
  
  constructor(private fb: FormBuilder) {}
  
  onSubmit() {
    if (this.userForm.valid) {
      console.log(this.userForm.value);
    }
  }
}
```

**Interview Topics Covered**:
- Template-driven vs reactive forms
- Form validation strategies
- Custom validators
- Form state management
- Accessibility in forms

### 5. Routing and Navigation

**File**: `5-routing/routing-examples.ts`

**What you'll learn**:
- Route configuration and navigation
- Route parameters and query strings
- Route guards (CanActivate, CanDeactivate)
- Lazy loading modules
- Route resolvers
- Navigation programmatically

**Key Examples**:
```typescript
// Route configuration with guards
const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  {
    path: 'users/:id',
    component: UserDetailComponent,
    canActivate: [AuthGuard],
    resolve: { user: UserResolver }
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [AdminGuard]
  }
];

// Route guard implementation
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  
  canActivate(): boolean {
    if (this.auth.isAuthenticated()) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}
```

**Interview Topics Covered**:
- Route configuration best practices
- Guard types and use cases
- Lazy loading benefits
- Route data vs parameters
- Navigation strategies

### 6. RxJS Observables and Operators

**File**: `6-rxjs-examples/observables-operators.service.ts` & `rxjs-patterns.component.ts`

**What you'll learn**:
- Observable creation and subscription
- Common operators (map, filter, debounce, merge)
- Subject types (Subject, BehaviorSubject, ReplaySubject)
- Error handling with catchError and retry
- Memory management and unsubscription
- Real-world patterns (search, polling, caching)

**Key Examples**:
```typescript
// Search with debounce pattern
@Component({
  template: `
    <input #searchInput placeholder="Search users...">
    <div *ngFor="let user of searchResults$ | async">
      {{ user.name }}
    </div>
  `
})
export class SearchComponent implements OnInit, OnDestroy {
  @ViewChild('searchInput') searchInput!: ElementRef;
  searchResults$!: Observable<User[]>;
  private destroy$ = new Subject<void>();
  
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.searchResults$ = fromEvent(this.searchInput.nativeElement, 'input').pipe(
      map((event: any) => event.target.value),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => this.userService.searchUsers(term)),
      takeUntil(this.destroy$)
    );
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

**Interview Topics Covered**:
- Observable vs Promise differences
- Hot vs cold observables
- Operator categories and usage
- Memory leak prevention
- Error handling strategies
- Testing observables

### 7. Custom Directives and Pipes

**Files**: `7-custom-directives-pipes/custom-directives.ts` & `custom-pipes.ts`

**What you'll learn**:
- Attribute vs structural directives
- Host binding and listeners
- Directive lifecycle
- Pure vs impure pipes
- Parameterized pipes
- Performance considerations

**Key Examples**:
```typescript
// Custom highlight directive
@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective {
  @Input() appHighlight = 'yellow';
  
  @HostListener('mouseenter') onMouseEnter() {
    this.highlight(this.appHighlight);
  }
  
  @HostListener('mouseleave') onMouseLeave() {
    this.highlight('');
  }
  
  private highlight(color: string) {
    this.el.nativeElement.style.backgroundColor = color;
  }
  
  constructor(private el: ElementRef) {}
}

// Custom pipe for text truncation
@Pipe({ name: 'truncate', pure: true })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit = 25, trail = '...'): string {
    return value.length > limit ? value.substring(0, limit) + trail : value;
  }
}
```

**Interview Topics Covered**:
- Directive types and use cases
- Host binding vs renderer
- Pipe purity and performance
- Custom pipe testing
- Directive composition

### 8. TypeScript Advanced Concepts

**Files**: `8-typescript-advanced/generics-examples.ts`, `decorators-examples.ts`, `interfaces-examples.ts`

**What you'll learn**:
- Generic types and constraints
- Decorator patterns and factories
- Interface composition and extension
- Utility types (Partial, Pick, Omit)
- Conditional types
- Advanced type patterns

**Key Examples**:
```typescript
// Generic service with constraints
interface Identifiable {
  id: string;
}

class Repository<T extends Identifiable> {
  private items: T[] = [];
  
  add(item: T): void {
    this.items.push(item);
  }
  
  findById(id: string): T | undefined {
    return this.items.find(item => item.id === id);
  }
  
  update(id: string, updates: Partial<T>): T | undefined {
    const item = this.findById(id);
    if (item) {
      Object.assign(item, updates);
    }
    return item;
  }
}

// Custom decorator
function LogMethod(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  
  descriptor.value = function(...args: any[]) {
    console.log(`Calling ${propertyKey} with args:`, args);
    const result = originalMethod.apply(this, args);
    console.log(`${propertyKey} returned:`, result);
    return result;
  };
}
```

**Interview Topics Covered**:
- Generic constraints and variance
- Decorator execution order
- Interface vs type aliases
- Utility type implementation
- Type guards and narrowing

### 9. State Management

**Files**: `9-state-management/ngrx-examples.ts` & `services-state-management.ts`

**What you'll learn**:
- NgRx pattern (Actions, Reducers, Effects, Selectors)
- Service-based state management
- State immutability
- Side effect handling
- State composition
- Testing state management

**Key Examples**:
```typescript
// NgRx pattern
// Actions
export const loadUsers = createAction('[User] Load Users');
export const loadUsersSuccess = createAction(
  '[User] Load Users Success',
  props<{ users: User[] }>()
);

// Reducer
const userReducer = createReducer(
  initialState,
  on(loadUsers, state => ({ ...state, loading: true })),
  on(loadUsersSuccess, (state, { users }) => ({
    ...state,
    users,
    loading: false
  }))
);

// Service-based state management
@Injectable({ providedIn: 'root' })
export class UserStateService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  users$ = this.usersSubject.asObservable();
  
  addUser(user: User): void {
    const currentUsers = this.usersSubject.value;
    this.usersSubject.next([...currentUsers, user]);
  }
  
  updateUser(id: string, updates: Partial<User>): void {
    const currentUsers = this.usersSubject.value;
    const updatedUsers = currentUsers.map(user =>
      user.id === id ? { ...user, ...updates } : user
    );
    this.usersSubject.next(updatedUsers);
  }
}
```

**Interview Topics Covered**:
- State management patterns
- NgRx vs service-based approaches
- Immutability importance
- Side effect handling
- State normalization
- Testing strategies

### 10. Performance Optimization

**File**: `10-performance-optimization/performance-examples.ts`

**What you'll learn**:
- OnPush change detection strategy
- Lazy loading and code splitting
- Virtual scrolling for large lists
- Tree shaking and bundle optimization
- Memory leak prevention
- Image optimization
- Performance monitoring

**Key Examples**:
```typescript
// OnPush component
@Component({
  selector: 'app-user-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="user-card">
      <h3>{{ user.name }}</h3>
      <p>{{ user.email }}</p>
    </div>
  `
})
export class UserCardComponent {
  @Input() user!: User;
  
  // Only triggers change detection when input changes
}

// Virtual scrolling
@Component({
  template: `
    <cdk-virtual-scroll-viewport itemSize="50" class="viewport">
      <div *cdkVirtualFor="let item of items">{{ item.name }}</div>
    </cdk-virtual-scroll-viewport>
  `
})
export class VirtualScrollComponent {
  items = Array.from({ length: 100000 }, (_, i) => ({ name: `Item ${i}` }));
}

// Lazy loading
const routes: Routes = [
  {
    path: 'feature',
    loadChildren: () => import('./feature/feature.module').then(m => m.FeatureModule)
  }
];
```

**Interview Topics Covered**:
- Change detection strategies
- Bundle optimization techniques
- Memory management
- Performance monitoring
- Image optimization
- Lazy loading benefits

## 🎯 Common Interview Questions

### Component Architecture
- **Q**: Explain the component lifecycle in Angular.
- **A**: Components go through creation, initialization, change detection, and destruction phases. Key hooks include ngOnInit (initialization), ngOnChanges (input changes), ngOnDestroy (cleanup).

### Data Flow
- **Q**: How does data flow between parent and child components?
- **A**: Parent to child via @Input properties, child to parent via @Output events and EventEmitter, or through services for complex scenarios.

### Services and DI
- **Q**: What is dependency injection and why is it useful?
- **A**: DI is a design pattern where dependencies are provided to a class rather than created by it. Benefits include testability, modularity, and loose coupling.

### Forms
- **Q**: When would you use template-driven vs reactive forms?
- **A**: Template-driven for simple forms with basic validation, reactive forms for complex forms, dynamic validation, or when you need programmatic control.

### RxJS
- **Q**: What's the difference between Subject and BehaviorSubject?
- **A**: Subject emits values to subscribers, BehaviorSubject stores the last emitted value and immediately emits it to new subscribers.

### Performance
- **Q**: How do you optimize Angular application performance?
- **A**: Use OnPush change detection, lazy loading, virtual scrolling, tree shaking, proper unsubscription, and bundle optimization.

## 🧪 Testing Examples

Each section includes testing patterns:

```typescript
// Component testing
describe('UserComponent', () => {
  let component: UserComponent;
  let fixture: ComponentFixture<UserComponent>;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserComponent]
    });
    fixture = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;
  });
  
  it('should display user name', () => {
    component.user = { id: '1', name: 'John Doe' };
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('h3').textContent).toContain('John Doe');
  });
});

// Service testing
describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });
  
  it('should fetch users', () => {
    const mockUsers = [{ id: '1', name: 'John' }];
    
    service.getUsers().subscribe(users => {
      expect(users).toEqual(mockUsers);
    });
    
    const req = httpMock.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);
  });
});
```

## 📖 Best Practices

### Code Organization
- Use feature modules for related functionality
- Follow single responsibility principle
- Implement proper error handling
- Use TypeScript strict mode

### Performance
- Implement OnPush change detection where appropriate
- Use trackBy functions in *ngFor
- Lazy load feature modules
- Optimize bundle size with tree shaking

### Security
- Sanitize user inputs
- Use HTTPS for API calls
- Implement proper authentication
- Avoid exposing sensitive data

### Accessibility
- Use semantic HTML
- Implement proper ARIA attributes
- Ensure keyboard navigation
- Provide alternative text for images

## 🔧 Development Tools

### Recommended Extensions
- Angular Language Service
- Angular Snippets
- TypeScript Hero
- Prettier
- ESLint

### Debugging
- Use Angular DevTools
- Browser developer tools
- Console logging strategies
- Unit test debugging

## 📚 Additional Resources

### Official Documentation
- [Angular Documentation](https://angular.io/docs)
- [RxJS Documentation](https://rxjs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

### Learning Resources
- Angular University courses
- NgRx documentation and examples
- Angular testing guides
- Performance optimization guides

### Community
- Angular Discord/Slack communities
- Stack Overflow Angular tag
- Angular subreddit
- Angular conferences and meetups

## 🤝 Contributing

Feel free to contribute by:
- Adding more examples
- Improving existing code
- Fixing bugs or typos
- Adding test cases
- Updating documentation

## 📄 License

This project is for educational purposes. Feel free to use these examples in your learning journey and interviews.

---

**Happy Learning! 🚀**

Remember: The key to acing Angular interviews is understanding the concepts deeply, not just memorizing code. Practice building real applications and explaining your thought process clearly.