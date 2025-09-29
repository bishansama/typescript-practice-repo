// Mock Angular Core types for standalone examples
interface OnInit {
  ngOnInit(): void;
}

interface OnDestroy {
  ngOnDestroy(): void;
}

// Mock Component decorator
const Component = (config: any) => (target: any) => target;

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  isActive: boolean;
}

@Component({
  selector: 'app-user-profile',
  template: `
    <div class="user-profile">
      <h2>User Profile</h2>
      
      <!-- String Interpolation -->
      <h3>Welcome, {{ user.name }}!</h3>
      
      <!-- Property Binding -->
      <img [src]="user.avatar" [alt]="user.name + ' avatar'">
      
      <!-- Class Binding -->
      <div [class.active]="user.isActive" [class.inactive]="!user.isActive">
        Status: {{ user.isActive ? 'Active' : 'Inactive' }}
      </div>
      
      <!-- Style Binding -->
      <div [style.color]="user.isActive ? 'green' : 'red'">
        {{ user.email }}
      </div>
      
      <!-- Two-way Data Binding -->
      <input [(ngModel)]="user.name" placeholder="Enter name">
      
      <!-- Event Binding -->
      <button (click)="toggleStatus()">Toggle Status</button>
      <button (click)="updateAge()">Increase Age</button>
      
      <!-- Conditional Rendering -->
      <div *ngIf="user.age >= 18; else minorTemplate">
        <p>User is an adult ({{ user.age }} years old)</p>
      </div>
      <ng-template #minorTemplate>
        <p>User is a minor ({{ user.age }} years old)</p>
      </ng-template>
      
      <!-- List Rendering -->
      <h4>User Hobbies:</h4>
      <ul>
        <li *ngFor="let hobby of hobbies; let i = index; trackBy: trackByHobby">
          {{ i + 1 }}. {{ hobby }}
        </li>
      </ul>
      
      <!-- Form Handling -->
      <form (ngSubmit)="onSubmit()" #userForm="ngForm">
        <input name="newHobby" [(ngModel)]="newHobby" placeholder="Add new hobby" required>
        <button type="submit" [disabled]="!userForm.valid">Add Hobby</button>
      </form>
    </div>
  `,
  styles: [`
    .user-profile {
      padding: 20px;
      border: 1px solid #ccc;
      border-radius: 8px;
      max-width: 500px;
      margin: 20px auto;
    }
    
    .active {
      background-color: #d4edda;
      color: #155724;
      padding: 5px;
      border-radius: 4px;
    }
    
    .inactive {
      background-color: #f8d7da;
      color: #721c24;
      padding: 5px;
      border-radius: 4px;
    }
    
    button {
      margin: 5px;
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      background-color: #007bff;
      color: white;
      cursor: pointer;
    }
    
    button:disabled {
      background-color: #6c757d;
      cursor: not-allowed;
    }
    
    input {
      padding: 8px;
      margin: 5px;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
  `]
})
export class UserProfileComponent implements OnInit, OnDestroy {
  user: User = {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    age: 25,
    isActive: true
  };

  hobbies: string[] = ['Reading', 'Swimming', 'Coding'];
  newHobby: string = '';

  constructor() {
    console.log('UserProfileComponent constructor called');
  }

  ngOnInit(): void {
    console.log('UserProfileComponent initialized');
    // Simulate loading user data
    this.loadUserData();
  }

  ngOnDestroy(): void {
    console.log('UserProfileComponent destroyed');
  }

  toggleStatus(): void {
    this.user.isActive = !this.user.isActive;
    console.log('User status toggled:', this.user.isActive);
  }

  updateAge(): void {
    this.user.age++;
    console.log('User age updated:', this.user.age);
  }

  onSubmit(): void {
    if (this.newHobby.trim()) {
      this.hobbies.push(this.newHobby.trim());
      this.newHobby = '';
      console.log('New hobby added:', this.hobbies);
    }
  }

  trackByHobby(index: number, hobby: string): string {
    return hobby;
  }

  private loadUserData(): void {
    // Simulate API call
    setTimeout(() => {
      console.log('User data loaded');
    }, 1000);
  }
}