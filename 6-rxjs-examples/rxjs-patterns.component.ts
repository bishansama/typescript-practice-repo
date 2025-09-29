// RxJS Patterns Component - Angular Interview Examples
// Demonstrates: Common RxJS patterns, best practices, and interview scenarios

// Simulated RxJS types and classes
interface Subscription {
  unsubscribe(): void;
  closed: boolean;
}

interface Observer<T> {
  next: (value: T) => void;
  error?: (error: any) => void;
  complete?: () => void;
}

interface Observable<T> {
  subscribe(observer: Observer<T>): Subscription;
  subscribe(next: (value: T) => void, error?: (error: any) => void, complete?: () => void): Subscription;
}

interface Subject<T> extends Observable<T> {
  next(value: T): void;
  error(error: any): void;
  complete(): void;
}

// Simple Observable implementation
class SimpleObservable<T> implements Observable<T> {
  constructor(private subscribeFn: (observer: Observer<T>) => (() => void) | void) {}

  subscribe(observerOrNext: Observer<T> | ((value: T) => void), error?: (error: any) => void, complete?: () => void): Subscription {
    const observer: Observer<T> = typeof observerOrNext === 'function' 
      ? { next: observerOrNext, error, complete }
      : observerOrNext;

    let unsubscribed = false;
    const unsubscribeFn = this.subscribeFn(observer);

    return {
      unsubscribe: () => {
        if (!unsubscribed) {
          unsubscribed = true;
          if (unsubscribeFn) unsubscribeFn();
        }
      },
      closed: unsubscribed
    };
  }
}

// Simple Subject implementation
class SimpleSubject<T> implements Subject<T> {
  private observers: Observer<T>[] = [];
  private isCompleted = false;
  private hasError = false;

  next(value: T): void {
    if (!this.isCompleted && !this.hasError) {
      this.observers.forEach(observer => observer.next(value));
    }
  }

  error(error: any): void {
    if (!this.isCompleted && !this.hasError) {
      this.hasError = true;
      this.observers.forEach(observer => {
        if (observer.error) observer.error(error);
      });
    }
  }

  complete(): void {
    if (!this.isCompleted && !this.hasError) {
      this.isCompleted = true;
      this.observers.forEach(observer => {
        if (observer.complete) observer.complete();
      });
    }
  }

  subscribe(observerOrNext: Observer<T> | ((value: T) => void), error?: (error: any) => void, complete?: () => void): Subscription {
    const observer: Observer<T> = typeof observerOrNext === 'function' 
      ? { next: observerOrNext, error, complete }
      : observerOrNext;

    this.observers.push(observer);

    return {
      unsubscribe: () => {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
          this.observers.splice(index, 1);
        }
      },
      closed: false
    };
  }
}

// Data interfaces
interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

interface SearchResult {
  query: string;
  results: string[];
  count: number;
}

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

// RxJS Patterns Component
class RxJSPatternsComponent {
  // Subjects for different patterns
  private userSubject = new SimpleSubject<User>();
  private searchSubject = new SimpleSubject<string>();
  private notificationSubject = new SimpleSubject<string>();
  private errorSubject = new SimpleSubject<Error>();

  // Public observables
  public user$ = this.userSubject;
  public search$ = this.searchSubject;
  public notifications$ = this.notificationSubject;
  public errors$ = this.errorSubject;

  // Subscription management
  private subscriptions: Subscription[] = [];
  private isDestroyed = false;

  // Component state
  currentUser: User | null = null;
  searchResults: SearchResult[] = [];
  notifications: string[] = [];
  errors: string[] = [];
  isLoading = false;

  constructor() {
    console.log('RxJSPatternsComponent initialized');
    this.setupSubscriptions();
    this.demonstratePatterns();
  }

  // 1. Basic Observable Creation Patterns
  createBasicObservable(): Observable<number> {
    console.log('Creating basic observable');
    
    return new SimpleObservable<number>((observer) => {
      let count = 0;
      
      const interval = setInterval(() => {
        observer.next(count++);
        
        if (count > 5) {
          if (observer.complete) observer.complete();
          clearInterval(interval);
        }
      }, 1000);

      // Cleanup function
      return () => {
        console.log('Basic observable cleanup');
        clearInterval(interval);
      };
    });
  }

  // 2. Observable from Promise Pattern
  createObservableFromPromise<T>(promise: Promise<T>): Observable<T> {
    console.log('Creating observable from promise');
    
    return new SimpleObservable<T>((observer) => {
      promise
        .then(value => {
          observer.next(value);
          if (observer.complete) observer.complete();
        })
        .catch(error => {
          if (observer.error) observer.error(error);
        });
    });
  }

  // 3. Observable from Array Pattern
  createObservableFromArray<T>(items: T[]): Observable<T> {
    console.log('Creating observable from array:', items);
    
    return new SimpleObservable<T>((observer) => {
      let index = 0;
      
      const interval = setInterval(() => {
        if (index < items.length) {
          observer.next(items[index++]);
        } else {
          if (observer.complete) observer.complete();
          clearInterval(interval);
        }
      }, 500);

      return () => clearInterval(interval);
    });
  }

  // 4. Subject Patterns
  demonstrateSubjectPatterns(): void {
    console.log('Demonstrating Subject patterns');

    // Regular Subject - multicast
    const regularSubject = new SimpleSubject<string>();
    
    // Subscribe before emitting
    regularSubject.subscribe(value => console.log('Subscriber 1:', value));
    regularSubject.next('First message');
    
    // Subscribe after emitting (won't receive previous messages)
    regularSubject.subscribe(value => console.log('Subscriber 2:', value));
    regularSubject.next('Second message');

    // BehaviorSubject pattern (with initial value)
    this.demonstrateBehaviorSubjectPattern();
    
    // ReplaySubject pattern (replay last N values)
    this.demonstrateReplaySubjectPattern();
  }

  private demonstrateBehaviorSubjectPattern(): void {
    console.log('Demonstrating BehaviorSubject pattern');
    
    // Simulate BehaviorSubject with initial value
    class BehaviorSubjectLike<T> extends SimpleSubject<T> {
      constructor(private initialValue: T) {
        super();
      }

      subscribe(observerOrNext: Observer<T> | ((value: T) => void), error?: (error: any) => void, complete?: () => void): Subscription {
        const subscription = super.subscribe(observerOrNext, error, complete);
        
        // Emit initial value immediately
        const observer: Observer<T> = typeof observerOrNext === 'function' 
          ? { next: observerOrNext, error, complete }
          : observerOrNext;
        
        observer.next(this.initialValue);
        return subscription;
      }

      next(value: T): void {
        this.initialValue = value;
        super.next(value);
      }
    }

    const behaviorSubject = new BehaviorSubjectLike('Initial Value');
    behaviorSubject.subscribe(value => console.log('BehaviorSubject subscriber:', value));
    behaviorSubject.next('Updated value');
  }

  private demonstrateReplaySubjectPattern(): void {
    console.log('Demonstrating ReplaySubject pattern');
    
    // Simulate ReplaySubject with buffer
    class ReplaySubjectLike<T> extends SimpleSubject<T> {
      private buffer: T[] = [];
      
      constructor(private bufferSize: number = 1) {
        super();
      }

      next(value: T): void {
        this.buffer.push(value);
        if (this.buffer.length > this.bufferSize) {
          this.buffer.shift();
        }
        super.next(value);
      }

      subscribe(observerOrNext: Observer<T> | ((value: T) => void), error?: (error: any) => void, complete?: () => void): Subscription {
        const subscription = super.subscribe(observerOrNext, error, complete);
        
        // Replay buffered values
        const observer: Observer<T> = typeof observerOrNext === 'function' 
          ? { next: observerOrNext, error, complete }
          : observerOrNext;
        
        this.buffer.forEach(value => observer.next(value));
        return subscription;
      }
    }

    const replaySubject = new ReplaySubjectLike<string>(3);
    replaySubject.next('Message 1');
    replaySubject.next('Message 2');
    replaySubject.next('Message 3');
    
    replaySubject.subscribe(value => console.log('ReplaySubject subscriber:', value));
  }

  // 5. Common Operator Patterns (simplified implementations)
  demonstrateOperatorPatterns(): void {
    console.log('Demonstrating operator patterns');

    // Map pattern
    this.demonstrateMapPattern();
    
    // Filter pattern
    this.demonstrateFilterPattern();
    
    // Debounce pattern
    this.demonstrateDebouncePattern();
    
    // Merge pattern
    this.demonstrateMergePattern();
  }

  private demonstrateMapPattern(): void {
    console.log('Map pattern: Transform each emitted value');
    
    const source = this.createObservableFromArray([1, 2, 3, 4, 5]);
    const mapped = this.mapValues(source, (x: number) => x * 2);
    
    mapped.subscribe(value => console.log('Mapped value:', value));
  }

  private demonstrateFilterPattern(): void {
    console.log('Filter pattern: Filter values based on condition');
    
    const source = this.createObservableFromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const filtered = this.filterValues(source, (x: number) => x % 2 === 0);
    
    filtered.subscribe(value => console.log('Filtered value (even):', value));
  }

  private demonstrateDebouncePattern(): void {
    console.log('Debounce pattern: Delay emissions until quiet period');
    
    const source = new SimpleSubject<string>();
    const debounced = this.debounceValues(source, 300);
    
    debounced.subscribe(value => console.log('Debounced value:', value));
    
    // Simulate rapid inputs
    source.next('a');
    setTimeout(() => source.next('an'), 50);
    setTimeout(() => source.next('ang'), 100);
    setTimeout(() => source.next('angu'), 150);
    setTimeout(() => source.next('angul'), 200);
    setTimeout(() => source.next('angular'), 250);
    // Only 'angular' should be emitted after 300ms delay
  }

  private demonstrateMergePattern(): void {
    console.log('Merge pattern: Combine multiple observables');
    
    const source1 = this.createObservableFromArray(['A', 'B', 'C']);
    const source2 = this.createObservableFromArray(['1', '2', '3']);
    const merged = this.mergeObservables(source1, source2);
    
    merged.subscribe(value => console.log('Merged value:', value));
  }

  // 6. Error Handling Patterns
  demonstrateErrorHandling(): void {
    console.log('Demonstrating error handling patterns');

    // Catch and recover
    this.demonstrateCatchAndRecover();
    
    // Retry pattern
    this.demonstrateRetryPattern();
    
    // Global error handling
    this.setupGlobalErrorHandling();
  }

  private demonstrateCatchAndRecover(): void {
    console.log('Catch and recover pattern');
    
    const errorObservable = new SimpleObservable<string>((observer) => {
      setTimeout(() => {
        if (observer.error) observer.error(new Error('Something went wrong'));
      }, 1000);
    });

    const recovered = this.catchError(errorObservable, (error: Error) => {
      console.log('Caught error:', error.message);
      return this.createObservableFromArray(['Fallback value']);
    });

    recovered.subscribe(value => console.log('Recovered value:', value));
  }

  private demonstrateRetryPattern(): void {
    console.log('Retry pattern');
    
    let attempts = 0;
    const flakyObservable = new SimpleObservable<string>((observer) => {
      attempts++;
      console.log(`Attempt ${attempts}`);
      
      if (attempts < 3) {
        setTimeout(() => {
          if (observer.error) observer.error(new Error(`Attempt ${attempts} failed`));
        }, 100);
      } else {
        setTimeout(() => {
          observer.next('Success!');
          if (observer.complete) observer.complete();
        }, 100);
      }
    });

    const retried = this.retryOperation(flakyObservable, 3);
    retried.subscribe({
      next: value => console.log('Retry success:', value),
      error: error => console.log('Retry failed:', error.message)
    });
  }

  private setupGlobalErrorHandling(): void {
    console.log('Setting up global error handling');
    
    this.errors$.subscribe(error => {
      console.error('Global error handler:', error.message);
      this.errors.push(error.message);
    });
  }

  // 7. Memory Management Patterns
  demonstrateMemoryManagement(): void {
    console.log('Demonstrating memory management patterns');

    // Manual unsubscription
    this.demonstrateManualUnsubscription();
    
    // Subscription array pattern
    this.demonstrateSubscriptionArray();
    
    // TakeUntil pattern
    this.demonstrateTakeUntilPattern();
  }

  private demonstrateManualUnsubscription(): void {
    console.log('Manual unsubscription pattern');
    
    const observable = this.createBasicObservable();
    const subscription = observable.subscribe(value => {
      console.log('Manual subscription value:', value);
    });

    // Unsubscribe after 3 seconds
    setTimeout(() => {
      console.log('Manually unsubscribing');
      subscription.unsubscribe();
    }, 3000);
  }

  private demonstrateSubscriptionArray(): void {
    console.log('Subscription array pattern');
    
    const obs1 = this.createBasicObservable();
    const obs2 = this.user$;
    const obs3 = this.notifications$;

    this.subscriptions.push(
      obs1.subscribe(value => console.log('Array managed sub 1:', value)),
      obs2.subscribe(user => console.log('Array managed sub 2:', user.name)),
      obs3.subscribe(notification => console.log('Array managed sub 3:', notification))
    );
  }

  private demonstrateTakeUntilPattern(): void {
    console.log('TakeUntil pattern for automatic unsubscription');
    
    const destroy$ = new SimpleSubject<void>();
    const source = this.createBasicObservable();
    
    const takeUntil = this.takeUntilDestroy(source, destroy$);
    
    takeUntil.subscribe(value => console.log('TakeUntil value:', value));
    
    // Trigger destruction after 3 seconds
    setTimeout(() => {
      console.log('Triggering takeUntil destruction');
      destroy$.next();
      destroy$.complete();
    }, 3000);
  }

  // 8. Real-world Patterns
  demonstrateRealWorldPatterns(): void {
    console.log('Demonstrating real-world patterns');

    // Search with debounce
    this.setupSearchWithDebounce();
    
    // Auto-save pattern
    this.setupAutoSave();
    
    // Polling pattern
    this.setupPolling();
    
    // WebSocket pattern
    this.setupWebSocketPattern();
  }

  private setupSearchWithDebounce(): void {
    console.log('Setting up search with debounce');
    
    const searchInput$ = this.search$;
    const debouncedSearch = this.debounceValues(searchInput$, 300);
    
    const searchSubscription = debouncedSearch.subscribe(query => {
      if (query.length > 2) {
        console.log('Searching for:', query);
        this.performSearch(query);
      }
    });

    this.subscriptions.push(searchSubscription);
  }

  private setupAutoSave(): void {
    console.log('Setting up auto-save pattern');
    
    const formChanges$ = new SimpleSubject<any>();
    const debouncedSave = this.debounceValues(formChanges$, 2000);
    
    const saveSubscription = debouncedSave.subscribe(formData => {
      console.log('Auto-saving form data:', formData);
      this.saveFormData(formData);
    });

    this.subscriptions.push(saveSubscription);

    // Simulate form changes
    setTimeout(() => formChanges$.next({ field1: 'value1' }), 500);
    setTimeout(() => formChanges$.next({ field1: 'value1', field2: 'value2' }), 1000);
    setTimeout(() => formChanges$.next({ field1: 'value1', field2: 'value2', field3: 'value3' }), 1500);
  }

  private setupPolling(): void {
    console.log('Setting up polling pattern');
    
    const polling$ = this.createPollingObservable(3000);
    
    const pollingSubscription = polling$.subscribe(data => {
      console.log('Polled data:', data);
    });

    this.subscriptions.push(pollingSubscription);
  }

  private setupWebSocketPattern(): void {
    console.log('Setting up WebSocket pattern');
    
    const webSocket$ = this.createWebSocketObservable();
    
    const wsSubscription = webSocket$.subscribe({
      next: message => console.log('WebSocket message:', message),
      error: error => console.error('WebSocket error:', error),
      complete: () => console.log('WebSocket connection closed')
    });

    this.subscriptions.push(wsSubscription);
  }

  // 9. Advanced Patterns
  demonstrateAdvancedPatterns(): void {
    console.log('Demonstrating advanced patterns');

    // State management pattern
    this.demonstrateStateManagement();
    
    // Caching pattern
    this.demonstrateCaching();
    
    // Rate limiting pattern
    this.demonstrateRateLimiting();
  }

  private demonstrateStateManagement(): void {
    console.log('State management pattern');
    
    const actions$ = new SimpleSubject<{ type: string; payload: any }>();
    const initialState = { count: 0, user: null };
    
    const state$ = this.scanState(actions$, (state: any, action: any) => {
      switch (action.type) {
        case 'INCREMENT':
          return { ...state, count: state.count + 1 };
        case 'DECREMENT':
          return { ...state, count: state.count - 1 };
        case 'SET_USER':
          return { ...state, user: action.payload };
        default:
          return state;
      }
    }, initialState);

    state$.subscribe(state => console.log('State:', state));

    // Dispatch actions
    actions$.next({ type: 'INCREMENT', payload: null });
    actions$.next({ type: 'INCREMENT', payload: null });
    actions$.next({ type: 'SET_USER', payload: { name: 'John' } });
    actions$.next({ type: 'DECREMENT', payload: null });
  }

  private demonstrateCaching(): void {
    console.log('Caching pattern');
    
    // Simple cache implementation
    const cache = new Map<string, any>();
    
    const getCachedData = (key: string) => {
      if (cache.has(key)) {
        console.log('Cache hit for:', key);
        return this.createObservableFromArray([cache.get(key)]);
      } else {
        console.log('Cache miss for:', key);
        return this.simulateApiCall(key).subscribe(data => {
          cache.set(key, data);
          return data;
        });
      }
    };

    // Test caching
    getCachedData('user-1');
    setTimeout(() => getCachedData('user-1'), 1000); // Should hit cache
  }

  private demonstrateRateLimiting(): void {
    console.log('Rate limiting pattern');
    
    const rapidClicks$ = new SimpleSubject<string>();
    const throttled$ = this.throttleValues(rapidClicks$, 1000);
    
    throttled$.subscribe(value => console.log('Throttled click:', value));
    
    // Simulate rapid clicks
    rapidClicks$.next('Click 1');
    setTimeout(() => rapidClicks$.next('Click 2'), 100);
    setTimeout(() => rapidClicks$.next('Click 3'), 200);
    setTimeout(() => rapidClicks$.next('Click 4'), 300);
    setTimeout(() => rapidClicks$.next('Click 5'), 1200); // This should go through
  }

  // Helper methods (simplified operator implementations)
  private mapValues<T, R>(source: Observable<T>, mapFn: (value: T) => R): Observable<R> {
    return new SimpleObservable<R>((observer) => {
      return source.subscribe({
        next: value => observer.next(mapFn(value)),
        error: error => { if (observer.error) observer.error(error); },
        complete: () => { if (observer.complete) observer.complete(); }
      }).unsubscribe;
    });
  }

  private filterValues<T>(source: Observable<T>, predicate: (value: T) => boolean): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      return source.subscribe({
        next: value => {
          if (predicate(value)) {
            observer.next(value);
          }
        },
        error: error => { if (observer.error) observer.error(error); },
        complete: () => { if (observer.complete) observer.complete(); }
      }).unsubscribe;
    });
  }

  private debounceValues<T>(source: Observable<T>, delay: number): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      let timeoutId: any = null;

      const subscription = source.subscribe({
        next: value => {
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
          
          timeoutId = setTimeout(() => {
            observer.next(value);
          }, delay);
        },
        error: error => { if (observer.error) observer.error(error); },
        complete: () => { if (observer.complete) observer.complete(); }
      });

      return () => {
        subscription.unsubscribe();
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
    });
  }

  private mergeObservables<T>(...sources: Observable<T>[]): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      let completedCount = 0;
      const subscriptions = sources.map(source => 
        source.subscribe({
          next: value => observer.next(value),
          error: error => { if (observer.error) observer.error(error); },
          complete: () => {
            completedCount++;
            if (completedCount === sources.length) {
              if (observer.complete) observer.complete();
            }
          }
        })
      );

      return () => subscriptions.forEach(sub => sub.unsubscribe());
    });
  }

  private catchError<T>(source: Observable<T>, handler: (error: any) => Observable<T>): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      return source.subscribe({
        next: value => observer.next(value),
        error: error => {
          const fallback = handler(error);
          fallback.subscribe({
            next: value => observer.next(value),
            error: fallbackError => { if (observer.error) observer.error(fallbackError); },
            complete: () => { if (observer.complete) observer.complete(); }
          });
        },
        complete: () => { if (observer.complete) observer.complete(); }
      }).unsubscribe;
    });
  }

  private retryOperation<T>(source: Observable<T>, count: number): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      let attempts = 0;

      const subscribe = () => {
        source.subscribe({
          next: value => observer.next(value),
          error: error => {
            attempts++;
            if (attempts <= count) {
              console.log(`Retrying... (${attempts}/${count})`);
              setTimeout(subscribe, 1000);
            } else {
              if (observer.error) observer.error(error);
            }
          },
          complete: () => { if (observer.complete) observer.complete(); }
        });
      };

      subscribe();
    });
  }

  private takeUntilDestroy<T>(source: Observable<T>, notifier: Observable<any>): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      let completed = false;

      const sourceSubscription = source.subscribe({
        next: value => {
          if (!completed) observer.next(value);
        },
        error: error => {
          if (!completed && observer.error) observer.error(error);
        },
        complete: () => {
          if (!completed && observer.complete) observer.complete();
        }
      });

      const notifierSubscription = notifier.subscribe({
        next: () => {
          completed = true;
          if (observer.complete) observer.complete();
          sourceSubscription.unsubscribe();
          notifierSubscription.unsubscribe();
        }
      });

      return () => {
        sourceSubscription.unsubscribe();
        notifierSubscription.unsubscribe();
      };
    });
  }

  private scanState<T, R>(source: Observable<T>, accumulator: (acc: R, value: T) => R, seed: R): Observable<R> {
    return new SimpleObservable<R>((observer) => {
      let acc = seed;
      observer.next(acc);

      return source.subscribe({
        next: value => {
          acc = accumulator(acc, value);
          observer.next(acc);
        },
        error: error => { if (observer.error) observer.error(error); },
        complete: () => { if (observer.complete) observer.complete(); }
      }).unsubscribe;
    });
  }

  private throttleValues<T>(source: Observable<T>, duration: number): Observable<T> {
    return new SimpleObservable<T>((observer) => {
      let lastEmitTime = 0;

      return source.subscribe({
        next: value => {
          const now = Date.now();
          if (now - lastEmitTime >= duration) {
            lastEmitTime = now;
            observer.next(value);
          }
        },
        error: error => { if (observer.error) observer.error(error); },
        complete: () => { if (observer.complete) observer.complete(); }
      }).unsubscribe;
    });
  }

  private createPollingObservable(interval: number): Observable<any> {
    return new SimpleObservable<any>((observer) => {
      const poll = () => {
        // Simulate API call
        const data = { timestamp: new Date(), value: Math.random() * 100 };
        observer.next(data);
      };

      // Initial poll
      poll();
      
      // Set up interval
      const intervalId = setInterval(poll, interval);

      return () => {
        console.log('Polling stopped');
        clearInterval(intervalId);
      };
    });
  }

  private createWebSocketObservable(): Observable<any> {
    return new SimpleObservable<any>((observer) => {
      console.log('WebSocket: Connecting...');
      
      // Simulate connection
      setTimeout(() => {
        observer.next({ type: 'connection', status: 'connected' });
      }, 1000);

      // Simulate periodic messages
      const interval = setInterval(() => {
        observer.next({ type: 'data', value: Math.random() * 100 });
      }, 2000);

      // Simulate connection error after 10 seconds
      const errorTimeout = setTimeout(() => {
        if (observer.error) observer.error(new Error('WebSocket connection lost'));
      }, 10000);

      // Cleanup
      return () => {
        console.log('WebSocket: Disconnecting...');
        clearInterval(interval);
        clearTimeout(errorTimeout);
      };
    });
  }

  private simulateApiCall(key: string): Observable<any> {
    return new SimpleObservable<any>((observer) => {
      setTimeout(() => {
        const data = { id: key, name: `User ${key}`, timestamp: new Date() };
        observer.next(data);
        if (observer.complete) observer.complete();
      }, 1000);
    });
  }

  // Component lifecycle and setup
  private setupSubscriptions(): void {
    // User stream
    this.subscriptions.push(
      this.user$.subscribe(user => {
        this.currentUser = user;
        console.log('Current user updated:', user);
      })
    );

    // Notifications stream
    this.subscriptions.push(
      this.notifications$.subscribe(notification => {
        this.notifications.push(notification);
        console.log('New notification:', notification);
      })
    );

    // Error stream
    this.subscriptions.push(
      this.errors$.subscribe(error => {
        this.errors.push(error.message);
        console.error('New error:', error);
      })
    );
  }

  private demonstratePatterns(): void {
    // Run demonstrations with delays
    setTimeout(() => this.demonstrateSubjectPatterns(), 1000);
    setTimeout(() => this.demonstrateOperatorPatterns(), 3000);
    setTimeout(() => this.demonstrateErrorHandling(), 6000);
    setTimeout(() => this.demonstrateMemoryManagement(), 9000);
    setTimeout(() => this.demonstrateRealWorldPatterns(), 12000);
    setTimeout(() => this.demonstrateAdvancedPatterns(), 15000);
  }

  // Public methods for interaction
  emitUser(user: User): void {
    this.userSubject.next(user);
  }

  emitNotification(message: string): void {
    this.notificationSubject.next(message);
  }

  emitError(error: Error): void {
    this.errorSubject.next(error);
  }

  search(query: string): void {
    this.searchSubject.next(query);
  }

  private performSearch(query: string): void {
    // Simulate search API call
    setTimeout(() => {
      const results: SearchResult = {
        query,
        results: [`Result 1 for ${query}`, `Result 2 for ${query}`],
        count: 2
      };
      this.searchResults.push(results);
      console.log('Search completed:', results);
    }, 500);
  }

  private saveFormData(formData: any): void {
    // Simulate save API call
    console.log('Saving form data:', formData);
    this.emitNotification('Form data saved successfully');
  }

  // Cleanup
  ngOnDestroy(): void {
    console.log('RxJSPatternsComponent: Cleaning up');
    this.isDestroyed = true;
    
    // Unsubscribe from all subscriptions
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
    
    // Complete all subjects
    this.userSubject.complete();
    this.searchSubject.complete();
    this.notificationSubject.complete();
    this.errorSubject.complete();
  }

  // Demo runner
  runAllDemos(): void {
    console.log('Running all RxJS pattern demos...');
    
    // Emit test data
    this.emitUser({ id: 1, name: 'John Doe', email: 'john@example.com', active: true });
    this.emitNotification('Welcome to RxJS patterns demo!');
    
    // Test search
    this.search('angular');
    
    // Test error
    setTimeout(() => {
      this.emitError(new Error('Test error for demonstration'));
    }, 2000);
    
    console.log('All demos initiated. Check console for outputs.');
  }

  // Getters for template
  get activeSubscriptionCount(): number {
    return this.subscriptions.filter(sub => !sub.closed).length;
  }

  get hasActiveSubscriptions(): boolean {
    return this.activeSubscriptionCount > 0;
  }
}

// Template simulation
const template = `
<div class="rxjs-patterns">
  <h1>RxJS Patterns - Angular Interview Examples</h1>
  
  <!-- Control Panel -->
  <div class="control-panel">
    <h2>Demo Controls</h2>
    <div class="controls">
      <button (click)="runAllDemos()">Run All Demos</button>
      <button (click)="demonstrateSubjectPatterns()">Subject Patterns</button>
      <button (click)="demonstrateOperatorPatterns()">Operator Patterns</button>
      <button (click)="demonstrateErrorHandling()">Error Handling</button>
      <button (click)="demonstrateMemoryManagement()">Memory Management</button>
      <button (click)="demonstrateRealWorldPatterns()">Real-world Patterns</button>
      <button (click)="demonstrateAdvancedPatterns()">Advanced Patterns</button>
    </div>
  </div>

  <!-- Current State -->
  <div class="current-state">
    <h2>Current State</h2>
    <div class="state-grid">
      <div class="state-item">
        <h3>Current User</h3>
        <div *ngIf="currentUser; else noUser">
          <strong>{{ currentUser.name }}</strong><br>
          {{ currentUser.email }}<br>
          <span [class.active]="currentUser.active">
            {{ currentUser.active ? 'Active' : 'Inactive' }}
          </span>
        </div>
        <ng-template #noUser>No user selected</ng-template>
      </div>
      
      <div class="state-item">
        <h3>Notifications ({{ notifications.length }})</h3>
        <div class="notification-list">
          <div *ngFor="let notification of notifications.slice(-3)" class="notification">
            {{ notification }}
          </div>
        </div>
      </div>
      
      <div class="state-item">
        <h3>Search Results ({{ searchResults.length }})</h3>
        <div class="search-results">
          <div *ngFor="let result of searchResults.slice(-2)" class="search-result">
            <strong>{{ result.query }}:</strong> {{ result.count }} results
          </div>
        </div>
      </div>
      
      <div class="state-item">
        <h3>Errors ({{ errors.length }})</h3>
        <div class="error-list">
          <div *ngFor="let error of errors.slice(-3)" class="error">
            {{ error }}
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Interactive Controls -->
  <div class="interactive-controls">
    <h2>Interactive Controls</h2>
    
    <div class="control-section">
      <h3>User Management</h3>
      <button (click)="emitUser({id: 1, name: 'John Doe', email: 'john@example.com', active: true})">
        Emit Active User
      </button>
      <button (click)="emitUser({id: 2, name: 'Jane Smith', email: 'jane@example.com', active: false})">
        Emit Inactive User
      </button>
    </div>
    
    <div class="control-section">
      <h3>Notifications</h3>
      <button (click)="emitNotification('Info: Operation completed successfully')">
        Emit Info Notification
      </button>
      <button (click)="emitNotification('Warning: Please check your settings')">
        Emit Warning Notification
      </button>
    </div>
    
    <div class="control-section">
      <h3>Search</h3>
      <input type="text" 
             placeholder="Type to search..." 
             (input)="search($event.target.value)"
             class="search-input">
    </div>
    
    <div class="control-section">
      <h3>Error Testing</h3>
      <button (click)="emitError(new Error('Network connection failed'))">
        Emit Network Error
      </button>
      <button (click)="emitError(new Error('Validation failed'))">
        Emit Validation Error
      </button>
    </div>
  </div>

  <!-- Memory Management Info -->
  <div class="memory-management">
    <h2>Memory Management</h2>
    <div class="memory-stats">
      <div class="stat">
        <strong>Active Subscriptions:</strong> {{ activeSubscriptionCount }}
      </div>
      <div class="stat">
        <strong>Component Status:</strong> 
        <span [class.destroyed]="isDestroyed">{{ isDestroyed ? 'Destroyed' : 'Active' }}</span>
      </div>
    </div>
    <div class="memory-controls">
      <button (click)="ngOnDestroy()" [disabled]="isDestroyed">
        Simulate Component Destroy
      </button>
    </div>
  </div>

  <!-- Pattern Examples -->
  <div class="pattern-examples">
    <h2>Pattern Examples</h2>
    
    <div class="pattern-grid">
      <div class="pattern-card">
        <h3>Observable Creation</h3>
        <ul>
          <li>From Promise</li>
          <li>From Array</li>
          <li>Custom Observable</li>
          <li>Timer/Interval</li>
        </ul>
      </div>
      
      <div class="pattern-card">
        <h3>Subject Types</h3>
        <ul>
          <li>Subject (multicast)</li>
          <li>BehaviorSubject (initial value)</li>
          <li>ReplaySubject (replay buffer)</li>
          <li>AsyncSubject (last value)</li>
        </ul>
      </div>
      
      <div class="pattern-card">
        <h3>Common Operators</h3>
        <ul>
          <li>map, filter, tap</li>
          <li>debounceTime, throttleTime</li>
          <li>switchMap, mergeMap</li>
          <li>combineLatest, merge</li>
        </ul>
      </div>
      
      <div class="pattern-card">
        <h3>Error Handling</h3>
        <ul>
          <li>catchError</li>
          <li>retry, retryWhen</li>
          <li>throwError</li>
          <li>finalize</li>
        </ul>
      </div>
      
      <div class="pattern-card">
        <h3>Memory Management</h3>
        <ul>
          <li>Manual unsubscribe</li>
          <li>Subscription array</li>
          <li>takeUntil pattern</li>
          <li>async pipe</li>
        </ul>
      </div>
      
      <div class="pattern-card">
        <h3>Real-world Use Cases</h3>
        <ul>
          <li>Search with debounce</li>
          <li>Auto-save forms</li>
          <li>WebSocket connections</li>
          <li>Polling data</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- Console Output -->
  <div class="console-output">
    <h2>Console Output</h2>
    <p>Check the browser console for detailed RxJS pattern demonstrations and logs.</p>
    <button onclick="console.clear()">Clear Console</button>
  </div>
</div>
`;

// Styles simulation
const styles = `
.rxjs-patterns {
  padding: 20px;
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
}

.control-panel {
  background-color: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.controls button {
  padding: 10px 15px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.controls button:hover {
  background-color: #0056b3;
}

.current-state {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.state-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.state-item {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

.state-item h3 {
  margin-top: 0;
  color: #495057;
  font-size: 16px;
}

.active {
  color: #28a745;
  font-weight: bold;
}

.notification-list,
.search-results,
.error-list {
  max-height: 100px;
  overflow-y: auto;
}

.notification,
.search-result {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 5px 8px;
  margin-bottom: 5px;
  font-size: 12px;
}

.error {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
  padding: 5px 8px;
  margin-bottom: 5px;
  font-size: 12px;
  color: #721c24;
}

.interactive-controls {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.control-section {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e9ecef;
}

.control-section:last-child {
  border-bottom: none;
}

.control-section h3 {
  margin-top: 0;
  color: #495057;
  font-size: 16px;
}

.control-section button {
  margin-right: 10px;
  margin-bottom: 5px;
  padding: 8px 12px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.control-section button:hover {
  background-color: #545b62;
}

.search-input {
  width: 100%;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
}

.memory-management {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.memory-stats {
  display: flex;
  gap: 30px;
  margin-bottom: 15px;
}

.stat {
  font-size: 14px;
}

.destroyed {
  color: #dc3545;
  font-weight: bold;
}

.memory-controls button {
  padding: 8px 15px;
  background-color: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.memory-controls button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.pattern-examples {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.pattern-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.pattern-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
}

.pattern-card h3 {
  margin-top: 0;
  color: #495057;
  font-size: 16px;
}

.pattern-card ul {
  margin: 0;
  padding-left: 20px;
}

.pattern-card li {
  margin-bottom: 5px;
  font-size: 14px;
}

.console-output {
  background-color: #212529;
  color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}

.console-output h2 {
  color: #ffffff;
  margin-top: 0;
}

.console-output button {
  padding: 8px 15px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 10px;
}

@media (max-width: 768px) {
  .state-grid,
  .pattern-grid {
    grid-template-columns: 1fr;
  }
  
  .controls {
    flex-direction: column;
  }
  
  .controls button {
    width: 100%;
  }
  
  .memory-stats {
    flex-direction: column;
    gap: 10px;
  }
}
`;

export { 
  RxJSPatternsComponent,
  SimpleObservable,
  SimpleSubject,
  template,
  styles 
};