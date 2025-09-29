// Todo List Component - Angular Interview Example
// Demonstrates: Array manipulation, conditional rendering, form handling, filtering

interface TodoItem {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
  priority: 'low' | 'medium' | 'high';
}

type FilterType = 'all' | 'active' | 'completed';

class TodoListComponent {
  todos: TodoItem[] = [];
  newTodoText: string = '';
  selectedPriority: 'low' | 'medium' | 'high' = 'medium';
  currentFilter: FilterType = 'all';
  nextId: number = 1;

  // Lifecycle hooks
  ngOnInit(): void {
    console.log('TodoList component initialized');
    this.loadSampleData();
  }

  // Todo operations
  addTodo(): void {
    if (this.newTodoText.trim()) {
      const newTodo: TodoItem = {
        id: this.nextId++,
        text: this.newTodoText.trim(),
        completed: false,
        createdAt: new Date(),
        priority: this.selectedPriority
      };
      
      this.todos.push(newTodo);
      this.newTodoText = '';
      console.log('Todo added:', newTodo);
    }
  }

  toggleTodo(id: number): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      console.log('Todo toggled:', todo);
    }
  }

  deleteTodo(id: number): void {
    const index = this.todos.findIndex(t => t.id === id);
    if (index > -1) {
      const deletedTodo = this.todos.splice(index, 1)[0];
      console.log('Todo deleted:', deletedTodo);
    }
  }

  editTodo(id: number, newText: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo && newText.trim()) {
      todo.text = newText.trim();
      console.log('Todo edited:', todo);
    }
  }

  clearCompleted(): void {
    const completedCount = this.completedTodos.length;
    this.todos = this.todos.filter(todo => !todo.completed);
    console.log(`Cleared ${completedCount} completed todos`);
  }

  markAllComplete(): void {
    const allCompleted = this.todos.every(todo => todo.completed);
    this.todos.forEach(todo => {
      todo.completed = !allCompleted;
    });
    console.log('All todos marked as:', allCompleted ? 'incomplete' : 'complete');
  }

  // Filter operations
  setFilter(filter: FilterType): void {
    this.currentFilter = filter;
    console.log('Filter changed to:', filter);
  }

  // Computed properties (getters)
  get filteredTodos(): TodoItem[] {
    switch (this.currentFilter) {
      case 'active':
        return this.todos.filter(todo => !todo.completed);
      case 'completed':
        return this.todos.filter(todo => todo.completed);
      default:
        return this.todos;
    }
  }

  get activeTodos(): TodoItem[] {
    return this.todos.filter(todo => !todo.completed);
  }

  get completedTodos(): TodoItem[] {
    return this.todos.filter(todo => todo.completed);
  }

  get totalCount(): number {
    return this.todos.length;
  }

  get activeCount(): number {
    return this.activeTodos.length;
  }

  get completedCount(): number {
    return this.completedTodos.length;
  }

  get allCompleted(): boolean {
    return this.todos.length > 0 && this.todos.every(todo => todo.completed);
  }

  get hasCompletedTodos(): boolean {
    return this.completedCount > 0;
  }

  // Utility methods
  getPriorityClass(priority: string): string {
    return `priority-${priority}`;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString();
  }

  getTodosByPriority(priority: 'low' | 'medium' | 'high'): TodoItem[] {
    return this.todos.filter(todo => todo.priority === priority);
  }

  // Form validation
  get canAddTodo(): boolean {
    return this.newTodoText.trim().length > 0;
  }

  // Event handlers
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.addTodo();
    }
  }

  onTodoTextChange(id: number, event: Event): void {
    const target = event.target as HTMLInputElement;
    this.editTodo(id, target.value);
  }

  // Sample data
  private loadSampleData(): void {
    const sampleTodos: Omit<TodoItem, 'id'>[] = [
      {
        text: 'Learn Angular fundamentals',
        completed: true,
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        priority: 'high'
      },
      {
        text: 'Practice TypeScript',
        completed: false,
        createdAt: new Date(Date.now() - 43200000), // 12 hours ago
        priority: 'medium'
      },
      {
        text: 'Build a todo app',
        completed: false,
        createdAt: new Date(),
        priority: 'high'
      }
    ];

    sampleTodos.forEach(todo => {
      this.todos.push({
        ...todo,
        id: this.nextId++
      });
    });
  }
}

// Template simulation
const template = `
<div class="todo-app">
  <header class="todo-header">
    <h1>Todo List</h1>
    <div class="todo-stats">
      <span>Total: {{ totalCount }}</span>
      <span>Active: {{ activeCount }}</span>
      <span>Completed: {{ completedCount }}</span>
    </div>
  </header>

  <form class="todo-form" (ngSubmit)="addTodo()">
    <input
      type="text"
      [(ngModel)]="newTodoText"
      (keypress)="onKeyPress($event)"
      placeholder="What needs to be done?"
      class="todo-input">
    
    <select [(ngModel)]="selectedPriority" class="priority-select">
      <option value="low">Low Priority</option>
      <option value="medium">Medium Priority</option>
      <option value="high">High Priority</option>
    </select>
    
    <button 
      type="submit" 
      [disabled]="!canAddTodo"
      class="add-btn">
      Add Todo
    </button>
  </form>

  <div class="todo-filters">
    <button 
      (click)="setFilter('all')"
      [class.active]="currentFilter === 'all'"
      class="filter-btn">
      All
    </button>
    <button 
      (click)="setFilter('active')"
      [class.active]="currentFilter === 'active'"
      class="filter-btn">
      Active
    </button>
    <button 
      (click)="setFilter('completed')"
      [class.active]="currentFilter === 'completed'"
      class="filter-btn">
      Completed
    </button>
  </div>

  <div class="todo-actions" *ngIf="totalCount > 0">
    <button (click)="markAllComplete()" class="action-btn">
      {{ allCompleted ? 'Mark All Incomplete' : 'Mark All Complete' }}
    </button>
    <button 
      (click)="clearCompleted()" 
      [disabled]="!hasCompletedTodos"
      class="action-btn danger">
      Clear Completed
    </button>
  </div>

  <ul class="todo-list">
    <li 
      *ngFor="let todo of filteredTodos; trackBy: trackByTodo"
      [class]="getTodoClass(todo)"
      class="todo-item">
      
      <input 
        type="checkbox"
        [checked]="todo.completed"
        (change)="toggleTodo(todo.id)"
        class="todo-checkbox">
      
      <div class="todo-content">
        <span 
          [class.completed]="todo.completed"
          class="todo-text">
          {{ todo.text }}
        </span>
        <div class="todo-meta">
          <span [class]="getPriorityClass(todo.priority)">
            {{ todo.priority }}
          </span>
          <span class="todo-date">
            {{ formatDate(todo.createdAt) }}
          </span>
        </div>
      </div>
      
      <button 
        (click)="deleteTodo(todo.id)"
        class="delete-btn">
        ×
      </button>
    </li>
  </ul>

  <div *ngIf="filteredTodos.length === 0" class="empty-state">
    <p *ngIf="currentFilter === 'all'">No todos yet. Add one above!</p>
    <p *ngIf="currentFilter === 'active'">No active todos!</p>
    <p *ngIf="currentFilter === 'completed'">No completed todos!</p>
  </div>
</div>
`;

// Styles simulation
const styles = `
.todo-app {
  max-width: 600px;
  margin: 20px auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.todo-header {
  text-align: center;
  margin-bottom: 20px;
}

.todo-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 10px;
  font-size: 14px;
  color: #666;
}

.todo-form {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.todo-input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.priority-select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.add-btn {
  padding: 10px 20px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.add-btn:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.todo-filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background-color: white;
  cursor: pointer;
  border-radius: 4px;
}

.filter-btn.active {
  background-color: #007bff;
  color: white;
}

.todo-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.action-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background-color: white;
  cursor: pointer;
  border-radius: 4px;
}

.action-btn.danger {
  background-color: #dc3545;
  color: white;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid #eee;
  margin-bottom: 5px;
  border-radius: 4px;
}

.todo-item.completed {
  opacity: 0.6;
}

.todo-checkbox {
  margin-right: 10px;
}

.todo-content {
  flex: 1;
}

.todo-text.completed {
  text-decoration: line-through;
}

.todo-meta {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}

.priority-high { color: #dc3545; font-weight: bold; }
.priority-medium { color: #ffc107; }
.priority-low { color: #28a745; }

.delete-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #dc3545;
}

.empty-state {
  text-align: center;
  color: #666;
  font-style: italic;
  padding: 40px;
}
`;

export { TodoListComponent, template, styles };