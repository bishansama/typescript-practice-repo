// Simple Counter Component - Basic Angular Interview Example
// Demonstrates: Component creation, data binding, event handling, lifecycle hooks

interface CounterState {
  count: number;
  step: number;
  history: number[];
}

// Simulating Angular Component decorator
class CounterComponent {
  // Component properties
  state: CounterState = {
    count: 0,
    step: 1,
    history: []
  };

  title: string = 'Counter Application';
  maxCount: number = 100;
  minCount: number = -100;

  // Lifecycle hook simulation
  ngOnInit(): void {
    console.log('Counter component initialized');
    this.state.history.push(this.state.count);
  }

  ngOnDestroy(): void {
    console.log('Counter component destroyed');
  }

  // Event handlers
  increment(): void {
    if (this.state.count < this.maxCount) {
      this.state.count += this.state.step;
      this.addToHistory();
    }
  }

  decrement(): void {
    if (this.state.count > this.minCount) {
      this.state.count -= this.state.step;
      this.addToHistory();
    }
  }

  reset(): void {
    this.state.count = 0;
    this.state.history = [0];
  }

  setStep(newStep: number): void {
    this.state.step = Math.max(1, newStep);
  }

  // Computed properties (getters)
  get isAtMax(): boolean {
    return this.state.count >= this.maxCount;
  }

  get isAtMin(): boolean {
    return this.state.count <= this.minCount;
  }

  get canIncrement(): boolean {
    return !this.isAtMax;
  }

  get canDecrement(): boolean {
    return !this.isAtMin;
  }

  get countStatus(): string {
    if (this.state.count > 0) return 'positive';
    if (this.state.count < 0) return 'negative';
    return 'zero';
  }

  // Private methods
  private addToHistory(): void {
    this.state.history.push(this.state.count);
    // Keep only last 10 entries
    if (this.state.history.length > 10) {
      this.state.history = this.state.history.slice(-10);
    }
  }

  // Template methods
  getCounterClass(): string {
    return `counter-${this.countStatus}`;
  }

  getHistoryDisplay(): string {
    return this.state.history.join(' → ');
  }
}

// Template simulation (what would be in the HTML file)
const template = `
<div class="counter-container">
  <h1>{{ title }}</h1>
  
  <div class="counter-display" [class]="getCounterClass()">
    <span class="count-value">{{ state.count }}</span>
    <span class="count-status">({{ countStatus }})</span>
  </div>
  
  <div class="controls">
    <button 
      (click)="decrement()" 
      [disabled]="!canDecrement"
      class="btn btn-danger">
      - {{ state.step }}
    </button>
    
    <button 
      (click)="reset()" 
      class="btn btn-secondary">
      Reset
    </button>
    
    <button 
      (click)="increment()" 
      [disabled]="!canIncrement"
      class="btn btn-success">
      + {{ state.step }}
    </button>
  </div>
  
  <div class="step-control">
    <label>Step Size:</label>
    <input 
      type="number" 
      [value]="state.step"
      (input)="setStep($event.target.value)"
      min="1"
      max="10">
  </div>
  
  <div class="history" *ngIf="state.history.length > 1">
    <h3>History:</h3>
    <p>{{ getHistoryDisplay() }}</p>
  </div>
  
  <div class="info">
    <p>Range: {{ minCount }} to {{ maxCount }}</p>
    <p>Current Step: {{ state.step }}</p>
  </div>
</div>
`;

// CSS styles simulation
const styles = `
.counter-container {
  max-width: 400px;
  margin: 20px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  text-align: center;
  font-family: Arial, sans-serif;
}

.counter-display {
  font-size: 2em;
  margin: 20px 0;
  padding: 20px;
  border-radius: 8px;
}

.counter-positive {
  background-color: #d4edda;
  color: #155724;
}

.counter-negative {
  background-color: #f8d7da;
  color: #721c24;
}

.counter-zero {
  background-color: #e2e3e5;
  color: #383d41;
}

.controls {
  margin: 20px 0;
}

.btn {
  margin: 0 5px;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-success { background-color: #28a745; color: white; }
.btn-danger { background-color: #dc3545; color: white; }
.btn-secondary { background-color: #6c757d; color: white; }

.step-control {
  margin: 20px 0;
}

.step-control input {
  margin-left: 10px;
  padding: 5px;
  width: 60px;
}

.history {
  margin-top: 20px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.info {
  margin-top: 20px;
  font-size: 0.9em;
  color: #6c757d;
}
`;

export { CounterComponent, template, styles };