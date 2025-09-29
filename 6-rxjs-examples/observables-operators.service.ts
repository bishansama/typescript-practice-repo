// RxJS Observables and Operators - Angular Interview Examples
// Demonstrates: Observables, Operators, Subjects, Error Handling, Memory Management

// Mock RxJS imports (in real app, these would come from 'rxjs' and 'rxjs/operators')
interface Observer<T> {
  next: (value: T) => void;
  error?: (error: any) => void;
  complete?: () => void;
}

interface Subscription {
  unsubscribe(): void;
  closed: boolean;
}

interface Observable<T> {
  subscribe(observer: Observer<T>): Subscription;
  subscribe(next: (value: T) => void, error?: (error: any) => void, complete?: () => void): Subscription;
  pipe(...operators: any[]): Observable<any>;
}

interface Subject<T> extends Observable<T> {
  next(value: T): void;
  error(error: any): void;
  complete(): void;
  asObservable(): Observable<T>;
}

// Mock implementations
class MockObservable<T> implements Observable<T> {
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

  pipe(...operators: any[]): Observable<any> {
    // Simple pipe implementation that returns the same observable
    // In a real implementation, this would apply the operators
    return this as any;
  }
}

class MockSubject<T> implements Subject<T> {
  private observers: Observer<T>[] = [];
  private isCompleted = false;
  private hasError = false;

  next(value: T): void {
    if (!this.isCompleted && !this.hasError) {
      this.observers.forEach(observer => observer.next && observer.next(value));
    }
  }

  error(error: any): void {
    if (!this.isCompleted && !this.hasError) {
      this.hasError = true;
      this.observers.forEach(observer => observer.error && observer.error(error));
      this.observers = [];
    }
  }

  complete(): void {
    if (!this.isCompleted && !this.hasError) {
      this.isCompleted = true;
      this.observers.forEach(observer => observer.complete && observer.complete());
      this.observers = [];
    }
  }

  subscribe(observerOrNext: Observer<T> | ((value: T) => void), error?: (error: any) => void, complete?: () => void): Subscription {
    const observer: Observer<T> = typeof observerOrNext === 'function' 
      ? { next: observerOrNext, error, complete }
      : observerOrNext;

    if (!this.isCompleted && !this.hasError) {
      this.observers.push(observer);
    }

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

  asObservable(): Observable<T> {
    return new MockObservable<T>((observer) => {
      this.subscribe(observer);
    });
  }

  pipe(...operators: any[]): Observable<any> {
    // Simple pipe implementation that returns the same observable
    // In a real implementation, this would apply the operators
    return this as any;
  }
}

// Data interfaces
interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
  lastLogin?: Date;
}

interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}

interface SearchResult {
  query: string;
  results: any[];
  totalCount: number;
  page: number;
}

interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
}

interface StreamData {
  id: string;
  value: number;
  timestamp: Date;
  source: string;
}

// RxJS Service demonstrating various patterns
class RxJSExamplesService {
  // Subjects for different use cases
  private userSubject = new MockSubject<User>();
  private searchSubject = new MockSubject<string>();
  private notificationSubject = new MockSubject<string>();
  private dataStreamSubject = new MockSubject<StreamData>();
  private errorSubject = new MockSubject<Error>();

  // Public observables
  public user$ = this.userSubject.asObservable();
  public notifications$ = this.notificationSubject.asObservable();
  public dataStream$ = this.dataStreamSubject.asObservable();
  public errors$ = this.errorSubject.asObservable();

  // Subscription management
  private subscriptions: Subscription[] = [];

  constructor() {
    console.log('RxJSExamplesService initialized');
    this.setupExamples();
  }

  // 1. Basic Observable Creation
  createBasicObservable(): Observable<number> {
    console.log('Creating basic observable');
    
    return new MockObservable<number>((observer) => {
      let count = 0;
      
      const interval = setInterval(() => {
        count++;
        observer.next(count);
        
        if (count >= 5) {
          if (observer.complete) {
            observer.complete();
          }
          clearInterval(interval);
        }
      }, 1000);
      
      return () => {
        clearInterval(interval);
      };
    });
  }

  // 2. Observable from Promise
  createObservableFromPromise(): Observable<User> {
    
    return new MockObservable<User>((observer) => {
      const observable = this.simulateApiCall();
      
      observable.subscribe({
        next: (user) => {
          observer.next(user);
          if (observer.complete) observer.complete();
        },
        error: (error) => {
          if (observer.error) observer.error(error);
        }
      });
    });
  }

  // 3. Observable from Array
  createObservableFromArray(items: any[]): Observable<any> {
    console.log('Creating observable from array:', items);
    
    return new MockObservable<any>((observer) => {
      let index = 0;
      
      const interval = setInterval(() => {
        if (index < items.length) {
          observer.next(items[index++]);
        } else {
          observer.complete && observer.complete();
          clearInterval(interval);
        }
      }, 500);

      return () => clearInterval(interval);
    });
  }

  // 4. Hot vs Cold Observables
  createColdObservable(): Observable<number> {
    console.log('Creating cold observable (new execution for each subscriber)');
    
    return new MockObservable<number>((observer) => {
      console.log('Cold observable: Starting new execution');
      let count = 0;
      
      const interval = setInterval(() => {
        observer.next(count++);
      }, 1000);

      return () => {
        console.log('Cold observable: Cleanup');
        clearInterval(interval);
      };
    });
  }

  createHotObservable(): Observable<number> {
    console.log('Creating hot observable (shared execution)');
    
    // Simulate a hot observable using a subject
    const subject = new MockSubject<number>();
    let count = 0;
    
    const interval = setInterval(() => {
      subject.next(count++);
    }, 1000);

    // Cleanup after 10 seconds
    setTimeout(() => {
      subject.complete();
      clearInterval(interval);
    }, 10000);

    return subject.asObservable();
  }

  // 5. Subject Examples
  demonstrateSubjects(): void {
    console.log('Demonstrating different types of subjects');

    // Regular Subject
    const regularSubject = new MockSubject<string>();
    
    // Subscribe before emitting
    regularSubject.subscribe(value => console.log('Subscriber 1:', value));
    regularSubject.next('First message');
    
    // Subscribe after emitting (won't receive previous messages)
    regularSubject.subscribe(value => console.log('Subscriber 2:', value));
    regularSubject.next('Second message');

    // Behavior Subject simulation (would remember last value)
    this.simulateBehaviorSubject();
    
    // Replay Subject simulation (would replay last N values)
    this.simulateReplaySubject();
  }

  private simulateBehaviorSubject(): void {
    console.log('Simulating BehaviorSubject behavior');
    
    // In real RxJS, BehaviorSubject would emit the last value to new subscribers
    const behaviorSubject = new MockSubject<string>();
    let lastValue = 'Initial Value';
    
    // Override subscribe to emit last value immediately
    const originalSubscribe = behaviorSubject.subscribe.bind(behaviorSubject);
    behaviorSubject.subscribe = (observer: any) => {
      const subscription = originalSubscribe(observer);
      // Emit last value immediately
      if (typeof observer === 'function') {
        observer(lastValue);
      } else {
        observer.next(lastValue);
      }
      return subscription;
    };

    // Override next to store last value
    const originalNext = behaviorSubject.next.bind(behaviorSubject);
    behaviorSubject.next = (value: string) => {
      lastValue = value;
      originalNext(value);
    };

    behaviorSubject.subscribe(value => console.log('BehaviorSubject subscriber:', value));
    behaviorSubject.next('Updated value');
  }

  private simulateReplaySubject(): void {
    console.log('Simulating ReplaySubject behavior');
    
    // In real RxJS, ReplaySubject would replay the last N values
    const replaySubject = new MockSubject<string>();
    const replayBuffer: string[] = [];
    const bufferSize = 3;
    
    // Override subscribe to replay buffered values
    const originalSubscribe = replaySubject.subscribe.bind(replaySubject);
    replaySubject.subscribe = (observer: any) => {
      const subscription = originalSubscribe(observer);
      // Replay buffered values
      replayBuffer.forEach(value => {
        if (typeof observer === 'function') {
          observer(value);
        } else {
          observer.next(value);
        }
      });
      return subscription;
    };

    // Override next to maintain buffer
    const originalNext = replaySubject.next.bind(replaySubject);
    replaySubject.next = (value: string) => {
      replayBuffer.push(value);
      if (replayBuffer.length > bufferSize) {
        replayBuffer.shift();
      }
      originalNext(value);
    };

    replaySubject.next('Message 1');
    replaySubject.next('Message 2');
    replaySubject.next('Message 3');
    
    replaySubject.subscribe(value => console.log('ReplaySubject subscriber:', value));
  }

  // 6. Operator Examples
  demonstrateOperators(): void {
    console.log('Demonstrating RxJS operators');

    // Map operator simulation
    this.demonstrateMapOperator();
    
    // Filter operator simulation
    this.demonstrateFilterOperator();
    
    // Merge operator simulation
    this.demonstrateMergeOperator();
    
    // CombineLatest operator simulation
    this.demonstrateCombineLatestOperator();
    
    // SwitchMap operator simulation
    this.demonstrateSwitchMapOperator();
    
    // Debounce operator simulation
    this.demonstrateDebounceOperator();
    
    // Retry operator simulation
    this.demonstrateRetryOperator();
  }

  private demonstrateMapOperator(): void {
    console.log('Map operator: Transform each emitted value');
    
    const source = this.createObservableFromArray([1, 2, 3, 4, 5]);
    const mapped = this.mapOperator(source, (x: number) => x * 2);
    
    mapped.subscribe(value => console.log('Mapped value:', value));
  }

  private demonstrateFilterOperator(): void {
    console.log('Filter operator: Filter values based on condition');
    
    const source = this.createObservableFromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const filtered = this.filterOperator(source, (x: number) => x % 2 === 0);
    
    filtered.subscribe(value => console.log('Filtered value (even):', value));
  }

  private demonstrateMergeOperator(): void {
    console.log('Merge operator: Combine multiple observables');
    
    const source1 = this.createObservableFromArray(['A', 'B', 'C']);
    const source2 = this.createObservableFromArray([1, 2, 3]);
    const merged = this.mergeOperator(source1, source2);
    
    merged.subscribe(value => console.log('Merged value:', value));
  }

  private demonstrateCombineLatestOperator(): void {
    console.log('CombineLatest operator: Combine latest values from multiple observables');
    
    const source1 = new MockSubject<string>();
    const source2 = new MockSubject<number>();
    
    const combined = this.combineLatestOperator(
      source1.asObservable(),
      source2.asObservable(),
      (str, num) => `${str}-${num}`
    );
    
    combined.subscribe(value => console.log('Combined value:', value));
    
    // Emit values with delays
    setTimeout(() => source1.next('Hello'), 100);
    setTimeout(() => source2.next(1), 200);
    setTimeout(() => source1.next('World'), 300);
    setTimeout(() => source2.next(2), 400);
  }

  private demonstrateSwitchMapOperator(): void {
    console.log('SwitchMap operator: Switch to new observable, canceling previous');
    
    const source = new MockSubject<string>();
    const switched = this.switchMapOperator(source.asObservable(), (query: string) => {
      return this.simulateSearchRequest(query);
    });
    
    switched.subscribe(result => console.log('Search result:', result));
    
    // Simulate rapid search queries
    setTimeout(() => source.next('ang'), 100);
    setTimeout(() => source.next('angu'), 200);
    setTimeout(() => source.next('angul'), 300);
    setTimeout(() => source.next('angular'), 400);
  }

  private demonstrateDebounceOperator(): void {
    console.log('Debounce operator: Delay emissions until quiet period');
    
    const source = new MockSubject<string>();
    const debounced = this.debounceOperator(source.asObservable(), 300);
    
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

  private demonstrateRetryOperator(): void {
    console.log('Retry operator: Retry failed observable');
    
    let attemptCount = 0;
    const flakyObservable = new MockObservable<string>((observer) => {
      attemptCount++;
      console.log(`Attempt ${attemptCount}`);
      
      if (attemptCount < 3) {
        setTimeout(() => observer.error?.(new Error(`Attempt ${attemptCount} failed`)), 100);
      } else {
        setTimeout(() => {
          observer.next('Success!');
          if (observer.complete) observer.complete();
        }, 100);
      }
    });

    const retried = this.retryOperator(flakyObservable, 3);
    retried.subscribe({
      next: value => console.log('Retry success:', value),
      error: error => console.log('Retry failed:', error.message)
    });
  }

  // 7. Error Handling
  demonstrateErrorHandling(): void {
    console.log('Demonstrating error handling patterns');

    // CatchError operator simulation
    this.demonstrateCatchError();
    
    // Error recovery
    this.demonstrateErrorRecovery();
    
    // Global error handling
    this.setupGlobalErrorHandling();
  }

  private demonstrateCatchError(): void {
    console.log('CatchError: Handle errors gracefully');
    
    const errorObservable = new MockObservable<string>((observer) => {
      setTimeout(() => observer.error?.(new Error('Something went wrong')), 1000);
    });

    const handled = this.catchErrorOperator(errorObservable, (error: Error) => {
      console.log('Caught error:', error.message);
      return this.createObservableFromArray(['Fallback value']);
    });

    handled.subscribe(value => console.log('Handled value:', value));
  }

  private demonstrateErrorRecovery(): void {
    console.log('Error recovery with retry and fallback');
    
    let attempts = 0;
    const unreliableObservable = new MockObservable<string>((observer) => {
      attempts++;
      
      if (attempts <= 2) {
        setTimeout(() => observer.error?.(new Error(`Network error (attempt ${attempts})`)), 500);
      } else {
        setTimeout(() => {
          observer.next('Data loaded successfully');
          observer.complete?.();
        }, 500);
      }
    });

    const recovered = this.retryWithFallbackOperator(
      unreliableObservable,
      2,
      this.createObservableFromArray(['Cached data'])
    );

    recovered.subscribe({
      next: value => console.log('Recovered value:', value),
      error: error => console.log('Recovery failed:', error.message)
    });
  }

  private setupGlobalErrorHandling(): void {
    console.log('Setting up global error handling');
    
    this.errors$.subscribe(error => {
      console.error('Global error handler:', error.message);
      // In real app, this might send to logging service
      this.logError(error);
    });
  }

  // 8. Memory Management and Unsubscription
  demonstrateMemoryManagement(): void {
    console.log('Demonstrating memory management patterns');

    // Manual unsubscription
    this.demonstrateManualUnsubscription();
    
    // Subscription management
    this.demonstrateSubscriptionManagement();
    
    // TakeUntil pattern
    this.demonstrateTakeUntilPattern();
    
    // Async pipe simulation
    this.demonstrateAsyncPipePattern();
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

  private demonstrateSubscriptionManagement(): void {
    console.log('Subscription management with array');
    
    const obs1 = this.createBasicObservable();
    const obs2 = this.user$;
    const obs3 = this.notifications$;

    this.subscriptions.push(
      obs1.subscribe(value => console.log('Managed sub 1:', value)),
      obs2.subscribe(user => console.log('Managed sub 2:', user.name)),
      obs3.subscribe(notification => console.log('Managed sub 3:', notification))
    );

    // Simulate component destruction
    setTimeout(() => {
      this.unsubscribeAll();
    }, 5000);
  }

  private demonstrateTakeUntilPattern(): void {
    console.log('TakeUntil pattern for automatic unsubscription');
    
    const destroy$ = new MockSubject<void>();
    const source = this.createBasicObservable();
    
    const takeUntil = this.takeUntilOperator(source, destroy$.asObservable());
    
    takeUntil.subscribe(value => console.log('TakeUntil value:', value));
    
    // Trigger destruction after 3 seconds
    setTimeout(() => {
      console.log('Triggering takeUntil destruction');
      destroy$.next();
      destroy$.complete();
    }, 3000);
  }

  private demonstrateAsyncPipePattern(): void {
    console.log('Async pipe pattern (automatic subscription management)');
    
    // In real Angular, async pipe handles subscription/unsubscription automatically
    const data$ = this.createObservableFromArray(['Item 1', 'Item 2', 'Item 3']);
    
    // Simulate async pipe behavior
    let subscription: Subscription | null = null;
    
    const simulateAsyncPipe = {
      subscribe: () => {
        if (subscription) subscription.unsubscribe();
        subscription = data$.subscribe(value => {
          console.log('Async pipe value:', value);
        });
      },
      unsubscribe: () => {
        if (subscription) {
          subscription.unsubscribe();
          subscription = null;
        }
      }
    };

    simulateAsyncPipe.subscribe();
    
    // Simulate component destruction
    setTimeout(() => {
      console.log('Async pipe auto-unsubscribe');
      simulateAsyncPipe.unsubscribe();
    }, 2000);
  }

  // 9. Real-world Examples
  createSearchWithDebounce(): Observable<SearchResult> {
    console.log('Creating search with debounce');
    
    const searchInput$ = this.searchSubject.asObservable();
    
    return this.debounceOperator(
      this.filterOperator(searchInput$, query => query.length > 2),
      300
    ).pipe(
      // In real implementation, this would use switchMap
      // switchMap(query => this.searchService.search(query))
    ) as any;
  }

  createAutoSave(): Observable<boolean> {
    console.log('Creating auto-save functionality');
    
    const formChanges$ = new MockSubject<any>();
    
    return this.debounceOperator(formChanges$.asObservable(), 2000).pipe(
      // In real implementation:
      // switchMap(formData => this.saveService.save(formData)),
      // map(response => response.success),
      // catchError(error => of(false))
    ) as any;
  }

  createWebSocketConnection(): Observable<WebSocketMessage> {
    console.log('Creating WebSocket connection simulation');
    
    return new MockObservable<WebSocketMessage>((observer) => {
      console.log('WebSocket: Connecting...');
      
      // Simulate connection
      setTimeout(() => {
        observer.next({
          type: 'connection',
          payload: { status: 'connected' },
          timestamp: new Date()
        });
      }, 1000);

      // Simulate periodic messages
      const interval = setInterval(() => {
        observer.next({
          type: 'data',
          payload: { value: Math.random() * 100 },
          timestamp: new Date()
        });
      }, 2000);

      // Simulate connection error after 10 seconds
      const errorTimeout = setTimeout(() => {
        observer.error?.(new Error('WebSocket connection lost'));
      }, 10000);

      // Cleanup
      return () => {
        console.log('WebSocket: Disconnecting...');
        clearInterval(interval);
        clearTimeout(errorTimeout);
      };
    });
  }

  createPollingService(interval: number = 5000): Observable<any> {
    console.log('Creating polling service with interval:', interval);
    
    return new MockObservable<any>((observer) => {
      const poll = () => {
        // Simulate API call
        this.simulateApiCall().subscribe({
          next: (data) => observer.next(data),
          error: (error) => observer.error?.(error)
        });
      };

      // Initial poll
      poll();
      
      // Set up interval
      const intervalId = setInterval(poll, interval);

      return () => {
        clearInterval(intervalId);
      };
    });
  }

  // 10. Advanced Patterns
  demonstrateAdvancedPatterns(): void {
    console.log('Demonstrating advanced RxJS patterns');

    // State management with scan
    this.demonstrateStateManagement();
    
    // Caching with shareReplay
    this.demonstrateCaching();
    
    // Rate limiting
    this.demonstrateRateLimiting();
    
    // Conditional logic
    this.demonstrateConditionalLogic();
  }

  private demonstrateStateManagement(): void {
    console.log('State management with scan operator');
    
    const actions$ = new MockSubject<{ type: string; payload: any }>();
    
    const state$ = this.scanOperator(
      actions$.asObservable(),
      (state: any, action: any) => {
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
      },
      { count: 0, user: null }
    );

    state$.subscribe(state => console.log('State:', state));

    // Dispatch actions
    actions$.next({ type: 'INCREMENT', payload: null });
    actions$.next({ type: 'INCREMENT', payload: null });
    actions$.next({ type: 'SET_USER', payload: { name: 'John' } });
    actions$.next({ type: 'DECREMENT', payload: null });
  }

  private demonstrateCaching(): void {
    console.log('Caching with shareReplay pattern');
    
    // Simulate expensive operation
    const expensiveOperation$ = new MockObservable<string>((observer) => {
      console.log('Expensive operation: Starting...');
      
      setTimeout(() => {
        observer.next('Expensive result');
        if (observer.complete) observer.complete();
      }, 2000);
    });

    // In real RxJS, shareReplay would cache the result
    const cached$ = this.shareReplayOperator(expensiveOperation$, 1);

    // Multiple subscriptions should only trigger one execution
    cached$.subscribe(value => console.log('Subscriber 1:', value));
    
    setTimeout(() => {
      cached$.subscribe(value => console.log('Subscriber 2:', value));
    }, 1000);
    
    setTimeout(() => {
      cached$.subscribe(value => console.log('Subscriber 3:', value));
    }, 3000);
  }

  private demonstrateRateLimiting(): void {
    console.log('Rate limiting with throttle');
    
    const rapidClicks$ = new MockSubject<string>();
    const throttled$ = this.throttleOperator(rapidClicks$.asObservable(), 1000);
    
    throttled$.subscribe(value => console.log('Throttled click:', value));
    
    // Simulate rapid clicks
    rapidClicks$.next('Click 1');
    setTimeout(() => rapidClicks$.next('Click 2'), 100);
    setTimeout(() => rapidClicks$.next('Click 3'), 200);
    setTimeout(() => rapidClicks$.next('Click 4'), 300);
    setTimeout(() => rapidClicks$.next('Click 5'), 1200); // This should go through
  }

  private demonstrateConditionalLogic(): void {
    console.log('Conditional logic with operators');
    
    const numbers$ = this.createObservableFromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    
    // Complex conditional processing
    const processed$ = this.mapOperator(
      this.filterOperator(numbers$, n => n > 3),
      n => n % 2 === 0 ? n * 2 : n + 10
    );
    
    processed$.subscribe(value => console.log('Processed value:', value));
  }

  // Utility methods and operator implementations
  private mapOperator<T, R>(source: Observable<T>, mapFn: (value: T) => R): Observable<R> {
    return new MockObservable<R>((observer) => {
      return source.subscribe({
        next: value => observer.next(mapFn(value)),
        error: error => observer.error?.(error),
        complete: () => observer.complete?.()
      }).unsubscribe;
    });
  }

  private filterOperator<T>(source: Observable<T>, predicate: (value: T) => boolean): Observable<T> {
    return new MockObservable<T>((observer) => {
      return source.subscribe({
        next: value => {
          if (predicate(value)) {
            observer.next(value);
          }
        },
        error: error => observer.error?.(error),
        complete: () => observer.complete?.()
      }).unsubscribe;
    });
  }

  private mergeOperator<T>(...sources: Observable<T>[]): Observable<T> {
    return new MockObservable<T>((observer) => {
      let completedCount = 0;
      const subscriptions = sources.map(source => 
        source.subscribe({
          next: value => observer.next(value),
          error: error => observer.error?.(error),
          complete: () => {
            completedCount++;
            if (completedCount === sources.length) {
              observer.complete?.();
            }
          }
        })
      );

      return () => subscriptions.forEach(sub => sub.unsubscribe());
    });
  }

  private combineLatestOperator<T, R, U>(
    source1: Observable<T>,
    source2: Observable<R>,
    combiner: (val1: T, val2: R) => U
  ): Observable<U> {
    return new MockObservable<U>((observer) => {
      let hasValue1 = false, hasValue2 = false;
      let value1: T, value2: R;

      const sub1 = source1.subscribe({
        next: val => {
          value1 = val;
          hasValue1 = true;
          if (hasValue2) {
            observer.next(combiner(value1, value2));
          }
        },
        error: error => observer.error?.(error)
      });

      const sub2 = source2.subscribe({
        next: val => {
          value2 = val;
          hasValue2 = true;
          if (hasValue1) {
            observer.next(combiner(value1, value2));
          }
        },
        error: error => observer.error?.(error)
      });

      return () => {
        sub1.unsubscribe();
        sub2.unsubscribe();
      };
    });
  }

  private switchMapOperator<T, R>(
    source: Observable<T>,
    project: (value: T) => Observable<R>
  ): Observable<R> {
    return new MockObservable<R>((observer) => {
      let innerSubscription: Subscription | null = null;

      const outerSubscription = source.subscribe({
        next: value => {
          if (innerSubscription) {
            innerSubscription.unsubscribe();
          }
          
          innerSubscription = project(value).subscribe({
            next: innerValue => observer.next(innerValue),
            error: error => observer.error?.(error),
            complete: () => {} // Don't complete outer observable
          });
        },
        error: error => observer.error?.(error),
        complete: () => observer.complete?.()
      });

      return () => {
        outerSubscription.unsubscribe();
        if (innerSubscription) {
          innerSubscription.unsubscribe();
        }
      };
    });
  }

  private debounceOperator<T>(source: Observable<T>, delay: number): Observable<T> {
    return new MockObservable<T>((observer) => {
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
        error: error => {
          if (observer.error) observer.error(error);
        },
        complete: () => {
          if (observer.complete) observer.complete();
        }
      });

      return () => {
        subscription.unsubscribe();
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
    });
  }

  private retryOperator<T>(source: Observable<T>, count: number): Observable<T> {
    return new MockObservable<T>((observer) => {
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
              observer.error?.(error);
            }
          },
          complete: () => observer.complete?.()
        });
      };

      subscribe();
    });
  }

  private catchErrorOperator<T>(
    source: Observable<T>,
    handler: (error: any) => Observable<T>
  ): Observable<T> {
    return new MockObservable<T>((observer) => {
      return source.subscribe({
        next: value => observer.next(value),
        error: error => {
          const fallback = handler(error);
          fallback.subscribe({
            next: value => observer.next(value),
            error: fallbackError => observer.error?.(fallbackError),
            complete: () => observer.complete?.()
          });
        },
        complete: () => observer.complete?.()
      }).unsubscribe;
    });
  }

  private retryWithFallbackOperator<T>(
    source: Observable<T>,
    retryCount: number,
    fallback: Observable<T>
  ): Observable<T> {
    const retried = this.retryOperator(source, retryCount);
    return this.catchErrorOperator(retried, () => fallback);
  }

  private takeUntilOperator<T>(source: Observable<T>, notifier: Observable<any>): Observable<T> {
    return new MockObservable<T>((observer) => {
      let completed = false;

      const sourceSubscription = source.subscribe({
        next: value => {
          if (!completed) observer.next(value);
        },
        error: error => {
          if (!completed) observer.error?.(error);
        },
        complete: () => {
          if (!completed) observer.complete?.();
        }
      });

      const notifierSubscription = notifier.subscribe({
        next: () => {
          completed = true;
          observer.complete?.();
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

  private scanOperator<T, R>(
    source: Observable<T>,
    accumulator: (acc: R, value: T) => R,
    seed: R
  ): Observable<R> {
    return new MockObservable<R>((observer) => {
      let acc = seed;
      observer.next(acc);

      return source.subscribe({
        next: value => {
          acc = accumulator(acc, value);
          observer.next(acc);
        },
        error: error => observer.error?.(error),
        complete: () => observer.complete?.()
      }).unsubscribe;
    });
  }

  private shareReplayOperator<T>(source: Observable<T>, bufferSize: number): Observable<T> {
    let subscription: Subscription | null = null;
    let buffer: T[] = [];
    let observers: Observer<T>[] = [];
    let hasCompleted = false;
    let hasError = false;
    let error: any = null;

    return new MockObservable<T>((observer) => {
      observers.push(observer);

      // Replay buffered values
      buffer.forEach(value => observer.next(value));

      if (hasCompleted) {
        observer.complete?.();
        return;
      }

      if (hasError) {
        observer.error?.(error);
        return;
      }

      // Start source subscription if not already started
      if (!subscription) {
        subscription = source.subscribe({
          next: value => {
            buffer.push(value);
            if (buffer.length > bufferSize) {
              buffer.shift();
            }
            observers.forEach(obs => obs.next(value));
          },
          error: err => {
            hasError = true;
            error = err;
            observers.forEach(obs => obs.error?.(err));
          },
          complete: () => {
            hasCompleted = true;
            observers.forEach(obs => obs.complete?.());
          }
        });
      }

      return () => {
        const index = observers.indexOf(observer);
        if (index > -1) {
          observers.splice(index, 1);
        }

        if (observers.length === 0 && subscription) {
          subscription.unsubscribe();
          subscription = null;
        }
      };
    });
  }

  private throttleOperator<T>(source: Observable<T>, duration: number): Observable<T> {
    return new MockObservable<T>((observer) => {
      let lastEmitTime = 0;

      return source.subscribe({
        next: value => {
          const now = Date.now();
          if (now - lastEmitTime >= duration) {
            lastEmitTime = now;
            observer.next(value);
          }
        },
        error: error => observer.error?.(error),
        complete: () => observer.complete?.()
      }).unsubscribe;
    });
  }

  // Helper methods
  private simulateApiCall(): Observable<User> {
    return new MockObservable<User>((observer) => {
      setTimeout(() => {
        if (Math.random() > 0.1) { // 90% success rate
          observer.next({
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            active: true,
            lastLogin: new Date()
          });
          observer.complete && observer.complete();
        } else {
          observer.error && observer.error(new Error('API call failed'));
        }
      }, 1000);
    });
  }

  private simulateSearchRequest(query: string): Observable<SearchResult> {
    return new MockObservable<SearchResult>((observer) => {
      setTimeout(() => {
        observer.next({
          query,
          results: [`Result for ${query} 1`, `Result for ${query} 2`],
          totalCount: 2,
          page: 1
        });
        if (observer.complete) observer.complete();
      }, 500);
    });
  }

  private logError(error: Error): void {
    console.error('Logged error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  }

  private unsubscribeAll(): void {
    console.log('Unsubscribing from all subscriptions');
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
  }

  private setupExamples(): void {
    // Emit some test data
    setTimeout(() => {
      this.userSubject.next({
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        active: true
      });
    }, 1000);

    setTimeout(() => {
      this.notificationSubject.next('Welcome to the application!');
    }, 2000);

    setTimeout(() => {
      this.dataStreamSubject.next({
        id: 'stream-1',
        value: 42,
        timestamp: new Date(),
        source: 'sensor-1'
      });
    }, 3000);
  }

  // Public methods for testing
  emitUser(user: User): void {
    this.userSubject.next(user);
  }

  emitNotification(message: string): void {
    this.notificationSubject.next(message);
  }

  emitError(error: Error): void {
    this.errorSubject.next(error);
  }

  emitSearchQuery(query: string): void {
    this.searchSubject.next(query);
  }

  // Cleanup
  ngOnDestroy(): void {
    console.log('RxJSExamplesService: Cleaning up');
    this.unsubscribeAll();
    
    // Complete all subjects
    this.userSubject.complete();
    this.searchSubject.complete();
    this.notificationSubject.complete();
    this.dataStreamSubject.complete();
    this.errorSubject.complete();
  }

  // Demo runner
  runAllExamples(): void {
    console.log('Running all RxJS examples...');
    
    // Basic observables
    console.log('\n=== Basic Observables ===');
    this.createBasicObservable().subscribe((value) => console.log('Basic:', value));
    
    this.delay(2000, () => {
      // Subjects
      console.log('\n=== Subjects ===');
      this.demonstrateSubjects();
      
      this.delay(2000, () => {
        // Operators
        console.log('\n=== Operators ===');
        this.demonstrateOperators();
        
        this.delay(3000, () => {
          // Error handling
          console.log('\n=== Error Handling ===');
          this.demonstrateErrorHandling();
          
          this.delay(2000, () => {
            // Memory management
            console.log('\n=== Memory Management ===');
            this.demonstrateMemoryManagement();
            
            this.delay(3000, () => {
              // Advanced patterns
              console.log('\n=== Advanced Patterns ===');
              this.demonstrateAdvancedPatterns();
              
              console.log('\nAll RxJS examples completed!');
            });
          });
        });
      });
    });
  }

  private delay(ms: number, callback: () => void): void {
    setTimeout(callback, ms);
  }
}

// Template simulation
const template = `
<div class="rxjs-examples">
  <h1>RxJS Examples - Angular Interview</h1>
  
  <!-- Control Panel -->
  <div class="control-panel">
    <h2>Control Panel</h2>
    <div class="controls">
      <button (click)="runAllExamples()">Run All Examples</button>
      <button (click)="demonstrateBasicObservables()">Basic Observables</button>
      <button (click)="demonstrateSubjects()">Subjects</button>
      <button (click)="demonstrateOperators()">Operators</button>
      <button (click)="demonstrateErrorHandling()">Error Handling</button>
      <button (click)="demonstrateMemoryManagement()">Memory Management</button>
      <button (click)="demonstrateAdvancedPatterns()">Advanced Patterns</button>
    </div>
  </div>

  <!-- Live Data Streams -->
  <div class="live-streams">
    <h2>Live Data Streams</h2>
    
    <div class="stream-section">
      <h3>User Stream</h3>
      <div class="stream-data">
        <div *ngIf="user$ | async as user">
          <strong>{{ user.name }}</strong> ({{ user.email }})
          <span [class.active]="user.active">{{ user.active ? 'Active' : 'Inactive' }}</span>
        </div>
      </div>
      <button (click)="emitTestUser()">Emit Test User</button>
    </div>

    <div class="stream-section">
      <h3>Notifications</h3>
      <div class="notifications">
        <div *ngFor="let notification of notifications$ | async" class="notification">
          {{ notification }}
        </div>
      </div>
      <button (click)="emitTestNotification()">Emit Notification</button>
    </div>

    <div class="stream-section">
      <h3>Data Stream</h3>
      <div class="data-stream">
        <div *ngIf="dataStream$ | async as data">
          <strong>{{ data.source }}:</strong> {{ data.value }} 
          <small>({{ data.timestamp | date:'medium' }})</small>
        </div>
      </div>
      <button (click)="emitTestData()">Emit Test Data</button>
    </div>
  </div>

  <!-- Search Example -->
  <div class="search-example">
    <h2>Search with Debounce</h2>
    <input 
      type="text" 
      placeholder="Type to search..." 
      (input)="onSearchInput($event)"
      class="search-input">
    <div class="search-results">
      <div *ngFor="let result of searchResults$ | async">
        {{ result }}
      </div>
    </div>
  </div>

  <!-- WebSocket Simulation -->
  <div class="websocket-example">
    <h2>WebSocket Connection</h2>
    <div class="connection-status">
      Status: <span [class]="connectionStatus">{{ connectionStatus }}</span>
    </div>
    <div class="websocket-messages">
      <div *ngFor="let message of webSocketMessages$ | async" class="ws-message">
        <strong>{{ message.type }}:</strong> 
        {{ message.payload | json }}
        <small>({{ message.timestamp | date:'medium' }})</small>
      </div>
    </div>
    <div class="ws-controls">
      <button (click)="connectWebSocket()">Connect</button>
      <button (click)="disconnectWebSocket()">Disconnect</button>
    </div>
  </div>

  <!-- Polling Example -->
  <div class="polling-example">
    <h2>Polling Service</h2>
    <div class="polling-status">
      <span>Polling: {{ isPolling ? 'Active' : 'Inactive' }}</span>
      <span>Last Update: {{ lastPollTime | date:'medium' }}</span>
    </div>
    <div class="polling-data">
      <div *ngIf="pollingData$ | async as data">
        {{ data | json }}
      </div>
    </div>
    <div class="polling-controls">
      <button (click)="startPolling()">Start Polling</button>
      <button (click)="stopPolling()">Stop Polling</button>
    </div>
  </div>

  <!-- Error Handling Demo -->
  <div class="error-demo">
    <h2>Error Handling</h2>
    <div class="error-controls">
      <button (click)="triggerError()">Trigger Error</button>
      <button (click)="triggerRetryableError()">Trigger Retryable Error</button>
      <button (click)="clearErrors()">Clear Errors</button>
    </div>
    <div class="error-display">
      <div *ngFor="let error of errors$ | async" class="error-message">
        <strong>Error:</strong> {{ error.message }}
        <small>({{ error.timestamp | date:'medium' }})</small>
      </div>
    </div>
  </div>

  <!-- Memory Management Info -->
  <div class="memory-info">
    <h2>Memory Management</h2>
    <div class="subscription-count">
      Active Subscriptions: {{ activeSubscriptionCount }}
    </div>
    <div class="memory-controls">
      <button (click)="createTestSubscriptions()">Create Test Subscriptions</button>
      <button (click)="unsubscribeAll()">Unsubscribe All</button>
    </div>
  </div>

  <!-- Console Output -->
  <div class="console-output">
    <h2>Console Output</h2>
    <div class="console-log">
      <div *ngFor="let log of consoleLog" [class]="log.type">
        <span class="timestamp">{{ log.timestamp | date:'HH:mm:ss.SSS' }}</span>
        <span class="message">{{ log.message }}</span>
      </div>
    </div>
    <button (click)="clearConsole()">Clear Console</button>
  </div>
</div>
`;

// Styles simulation
const styles = `
.rxjs-examples {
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

.live-streams {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stream-section {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
}

.stream-section h3 {
  margin-top: 0;
  color: #495057;
}

.stream-data {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 15px;
  min-height: 50px;
}

.active {
  color: #28a745;
  font-weight: bold;
}

.notifications {
  max-height: 150px;
  overflow-y: auto;
}

.notification {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 8px 12px;
  margin-bottom: 5px;
}

.search-example {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.search-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 16px;
  margin-bottom: 15px;
}

.search-results {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 15px;
  min-height: 100px;
}

.websocket-example {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.connection-status {
  margin-bottom: 15px;
  font-weight: bold;
}

.connected {
  color: #28a745;
}

.disconnected {
  color: #dc3545;
}

.connecting {
  color: #ffc107;
}

.websocket-messages {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 15px;
  max-height: 200px;
  overflow-y: auto;
  margin-bottom: 15px;
}

.ws-message {
  border-bottom: 1px solid #dee2e6;
  padding: 8px 0;
}

.ws-message:last-child {
  border-bottom: none;
}

.ws-controls {
  display: flex;
  gap: 10px;
}

.ws-controls button {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.ws-controls button:first-child {
  background-color: #28a745;
  color: white;
}

.ws-controls button:last-child {
  background-color: #dc3545;
  color: white;
}

.polling-example {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.polling-status {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-weight: bold;
}

.polling-data {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 15px;
  min-height: 80px;
  font-family: monospace;
}

.polling-controls {
  display: flex;
  gap: 10px;
}

.polling-controls button {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
}

.polling-controls button:first-child {
  background-color: #007bff;
}

.polling-controls button:last-child {
  background-color: #6c757d;
}

.error-demo {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.error-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.error-controls button {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
}

.error-controls button:nth-child(1) {
  background-color: #dc3545;
}

.error-controls button:nth-child(2) {
  background-color: #fd7e14;
}

.error-controls button:nth-child(3) {
  background-color: #28a745;
}

.error-display {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
  padding: 15px;
  max-height: 150px;
  overflow-y: auto;
}

.error-message {
  color: #721c24;
  margin-bottom: 10px;
  padding: 8px;
  background-color: #ffffff;
  border-radius: 4px;
}

.memory-info {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.subscription-count {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #495057;
}

.memory-controls {
  display: flex;
  gap: 10px;
}

.memory-controls button {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
}

.memory-controls button:first-child {
  background-color: #17a2b8;
}

.memory-controls button:last-child {
  background-color: #dc3545;
}

.console-output {
  background-color: #212529;
  color: #ffffff;
  border-radius: 8px;
  padding: 20px;
}

.console-output h2 {
  color: #ffffff;
  margin-top: 0;
}

.console-log {
  background-color: #000000;
  border-radius: 4px;
  padding: 15px;
  max-height: 300px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  margin-bottom: 15px;
}

.console-log div {
  margin-bottom: 5px;
  padding: 2px 0;
}

.console-log .log {
  color: #ffffff;
}

.console-log .info {
  color: #17a2b8;
}

.console-log .warn {
  color: #ffc107;
}

.console-log .error {
  color: #dc3545;
}

.timestamp {
  color: #6c757d;
  margin-right: 10px;
}

.message {
  color: inherit;
}

@media (max-width: 768px) {
  .live-streams {
    grid-template-columns: 1fr;
  }
  
  .controls {
    flex-direction: column;
  }
  
  .controls button {
    width: 100%;
  }
  
  .polling-status {
    flex-direction: column;
    gap: 5px;
  }
}
`;

export { 
  RxJSExamplesService,
  MockObservable,
  MockSubject,
  Observable,
  Subject,
  Observer,
  Subscription,
  template,
  styles 
};