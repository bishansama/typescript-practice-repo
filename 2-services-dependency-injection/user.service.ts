// User Service - Angular Interview Example
// Demonstrates: Service creation, dependency injection, data management, observables

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

interface UserCreateRequest {
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
}

interface UserUpdateRequest {
  name?: string;
  email?: string;
  role?: 'admin' | 'user' | 'moderator';
  isActive?: boolean;
}

// Simulating Angular Injectable decorator
// @Injectable({ providedIn: 'root' })
class UserService {
  private users: User[] = [];
  private nextId: number = 1;

  // Simulating dependency injection
  constructor(
    private httpClient?: any, // HttpClient would be injected
    private logger?: any      // Logger service would be injected
  ) {
    this.initializeUsers();
    this.log('UserService initialized');
  }

  // CRUD Operations
  getAllUsers(): User[] {
    this.log('Getting all users');
    return [...this.users]; // Return copy to prevent direct mutation
  }

  getUserById(id: number): User | null {
    this.log(`Getting user by id: ${id}`);
    return this.users.find(user => user.id === id) || null;
  }

  getUserByEmail(email: string): User | null {
    this.log(`Getting user by email: ${email}`);
    return this.users.find(user => user.email === email) || null;
  }

  createUser(userData: UserCreateRequest): User {
    this.log('Creating new user', userData);
    
    // Validate email uniqueness
    if (this.getUserByEmail(userData.email)) {
      throw new Error('User with this email already exists');
    }

    const newUser: User = {
      id: this.nextId++,
      ...userData,
      isActive: true,
      createdAt: new Date()
    };

    this.users.push(newUser);
    this.log('User created successfully', newUser);
    return { ...newUser };
  }

  updateUser(id: number, updates: UserUpdateRequest): User | null {
    this.log(`Updating user ${id}`, updates);
    
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      this.log(`User ${id} not found`);
      return null;
    }

    // Validate email uniqueness if email is being updated
    if (updates.email && updates.email !== this.users[userIndex].email) {
      const existingUser = this.getUserByEmail(updates.email);
      if (existingUser && existingUser.id !== id) {
        throw new Error('User with this email already exists');
      }
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updates
    };

    this.log('User updated successfully', this.users[userIndex]);
    return { ...this.users[userIndex] };
  }

  deleteUser(id: number): boolean {
    this.log(`Deleting user ${id}`);
    
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      this.log(`User ${id} not found`);
      return false;
    }

    this.users.splice(userIndex, 1);
    this.log('User deleted successfully');
    return true;
  }

  // Business logic methods
  activateUser(id: number): boolean {
    const user = this.getUserById(id);
    if (!user) return false;

    user.isActive = true;
    this.log(`User ${id} activated`);
    return true;
  }

  deactivateUser(id: number): boolean {
    const user = this.getUserById(id);
    if (!user) return false;

    user.isActive = false;
    this.log(`User ${id} deactivated`);
    return true;
  }

  updateLastLogin(id: number): boolean {
    const user = this.getUserById(id);
    if (!user) return false;

    user.lastLogin = new Date();
    this.log(`Updated last login for user ${id}`);
    return true;
  }

  // Query methods
  getActiveUsers(): User[] {
    return this.users.filter(user => user.isActive);
  }

  getUsersByRole(role: User['role']): User[] {
    return this.users.filter(user => user.role === role);
  }

  getRecentUsers(days: number = 7): User[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return this.users.filter(user => user.createdAt >= cutoffDate);
  }

  searchUsers(query: string): User[] {
    const lowercaseQuery = query.toLowerCase();
    return this.users.filter(user => 
      user.name.toLowerCase().includes(lowercaseQuery) ||
      user.email.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Statistics methods
  getUserCount(): number {
    return this.users.length;
  }

  getActiveUserCount(): number {
    return this.getActiveUsers().length;
  }

  getUserCountByRole(): Record<User['role'], number> {
    return this.users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<User['role'], number>);
  }

  // Validation methods
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidUserData(userData: UserCreateRequest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!userData.name || userData.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (!this.isValidEmail(userData.email)) {
      errors.push('Invalid email format');
    }

    if (!['admin', 'user', 'moderator'].includes(userData.role)) {
      errors.push('Invalid role');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Utility methods
  exportUsers(): string {
    return JSON.stringify(this.users, null, 2);
  }

  importUsers(jsonData: string): { success: boolean; imported: number; errors: string[] } {
    try {
      const importedUsers = JSON.parse(jsonData) as User[];
      const errors: string[] = [];
      let imported = 0;

      importedUsers.forEach((userData, index) => {
        try {
          // Convert string dates back to Date objects
          if (typeof userData.createdAt === 'string') {
            userData.createdAt = new Date(userData.createdAt);
          }
          if (userData.lastLogin && typeof userData.lastLogin === 'string') {
            userData.lastLogin = new Date(userData.lastLogin);
          }

          // Validate and create user
          const validation = this.isValidUserData(userData);
          if (!validation.valid) {
            errors.push(`User ${index + 1}: ${validation.errors.join(', ')}`);
            return;
          }

          // Check for duplicate email
          if (!this.getUserByEmail(userData.email)) {
            this.users.push({
              ...userData,
              id: this.nextId++
            });
            imported++;
          } else {
            errors.push(`User ${index + 1}: Email already exists`);
          }
        } catch (error) {
          errors.push(`User ${index + 1}: Invalid data format`);
        }
      });

      return { success: true, imported, errors };
    } catch (error) {
      return { success: false, imported: 0, errors: ['Invalid JSON format'] };
    }
  }

  // Private methods
  private initializeUsers(): void {
    const sampleUsers: Omit<User, 'id'>[] = [
      {
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: 'admin',
        isActive: true,
        createdAt: new Date(Date.now() - 86400000 * 30), // 30 days ago
        lastLogin: new Date(Date.now() - 3600000) // 1 hour ago
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        role: 'user',
        isActive: true,
        createdAt: new Date(Date.now() - 86400000 * 15), // 15 days ago
        lastLogin: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        name: 'Bob Johnson',
        email: 'bob.johnson@example.com',
        role: 'moderator',
        isActive: false,
        createdAt: new Date(Date.now() - 86400000 * 7), // 7 days ago
      }
    ];

    sampleUsers.forEach(userData => {
      this.users.push({
        ...userData,
        id: this.nextId++
      });
    });
  }

  private log(message: string, data?: any): void {
    if (this.logger) {
      this.logger.log(message, data);
    } else {
      console.log(`[UserService] ${message}`, data || '');
    }
  }
}

// Example of how this service would be used in a component
class UserManagementComponent {
  users: User[] = [];
  selectedUser: User | null = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.users = this.userService.getAllUsers();
  }

  createUser(userData: UserCreateRequest): void {
    try {
      const newUser = this.userService.createUser(userData);
      this.users = this.userService.getAllUsers();
      console.log('User created:', newUser);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  }

  selectUser(id: number): void {
    this.selectedUser = this.userService.getUserById(id);
  }

  toggleUserStatus(id: number): void {
    const user = this.userService.getUserById(id);
    if (user) {
      if (user.isActive) {
        this.userService.deactivateUser(id);
      } else {
        this.userService.activateUser(id);
      }
      this.loadUsers();
    }
  }
}

export { 
  UserService, 
  UserManagementComponent, 
  User, 
  UserCreateRequest, 
  UserUpdateRequest 
};