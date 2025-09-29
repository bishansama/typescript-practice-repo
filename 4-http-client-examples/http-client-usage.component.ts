// HTTP Client Usage Component - Angular Interview Example
// Demonstrates: HTTP service usage, error handling, loading states, async operations

import { ApiService, User, Post, Comment, HttpError, PaginatedResponse } from './api.service';

interface LoadingState {
  users: boolean;
  posts: boolean;
  comments: boolean;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
  uploading: boolean;
}

interface ComponentState {
  users: User[];
  posts: Post[];
  comments: Comment[];
  selectedUser: User | null;
  selectedPost: Post | null;
  currentPage: number;
  totalPages: number;
  searchQuery: string;
  error: HttpError | null;
  successMessage: string;
}

class HttpClientUsageComponent {
  // Services
  private apiService = new ApiService();

  // Component state
  state: ComponentState = {
    users: [],
    posts: [],
    comments: [],
    selectedUser: null,
    selectedPost: null,
    currentPage: 1,
    totalPages: 1,
    searchQuery: '',
    error: null,
    successMessage: ''
  };

  // Loading states
  loading: LoadingState = {
    users: false,
    posts: false,
    comments: false,
    creating: false,
    updating: false,
    deleting: false,
    uploading: false
  };

  // Form data
  newUser: Partial<User> = {
    name: '',
    email: '',
    username: '',
    phone: '',
    website: ''
  };

  newPost: Partial<Post> = {
    title: '',
    body: '',
    userId: 1
  };

  // File upload
  selectedFile: File | null = null;
  uploadProgress: number = 0;

  constructor() {}

  ngOnInit(): void {
    console.log('HttpClientUsageComponent initialized');
    this.loadInitialData();
  }

  // Initial data loading
  async loadInitialData(): Promise<void> {
    try {
      await Promise.all([
        this.loadUsers(),
        this.loadPosts()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      this.handleError(error as HttpError);
    }
  }

  // User operations
  async loadUsers(page: number = 1): Promise<void> {
    this.loading.users = true;
    this.clearMessages();

    try {
      console.log('Loading users...');
      
      if (this.state.searchQuery) {
        // Search users
        this.state.users = await this.apiService.searchUsers(this.state.searchQuery);
        this.state.currentPage = 1;
        this.state.totalPages = 1;
      } else {
        // Load paginated users
        const response: PaginatedResponse<User> = await this.apiService.getUsersWithPagination(page, 10);
        this.state.users = response.data;
        this.state.currentPage = response.page;
        this.state.totalPages = response.totalPages;
      }

      console.log('Users loaded successfully:', this.state.users);
      this.showSuccess('Users loaded successfully');
    } catch (error) {
      console.error('Error loading users:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.users = false;
    }
  }

  async loadUserById(id: number): Promise<void> {
    this.loading.users = true;
    this.clearMessages();

    try {
      console.log(`Loading user ${id}...`);
      this.state.selectedUser = await this.apiService.getUserById(id);
      console.log('User loaded successfully:', this.state.selectedUser);
      this.showSuccess(`User ${id} loaded successfully`);
    } catch (error) {
      console.error(`Error loading user ${id}:`, error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.users = false;
    }
  }

  async createUser(): Promise<void> {
    if (!this.isValidUser(this.newUser)) {
      this.handleError({
        error: 'Validation failed',
        status: 400,
        statusText: 'Bad Request',
        message: 'Please fill in all required fields',
        timestamp: new Date()
      });
      return;
    }

    this.loading.creating = true;
    this.clearMessages();

    try {
      console.log('Creating user:', this.newUser);
      const createdUser = await this.apiService.createUser(this.newUser);
      
      // Add to local state
      this.state.users.unshift(createdUser);
      
      // Reset form
      this.resetUserForm();
      
      console.log('User created successfully:', createdUser);
      this.showSuccess('User created successfully');
    } catch (error) {
      console.error('Error creating user:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.creating = false;
    }
  }

  async updateUser(id: number, userData: Partial<User>): Promise<void> {
    this.loading.updating = true;
    this.clearMessages();

    try {
      console.log(`Updating user ${id}:`, userData);
      const updatedUser = await this.apiService.updateUser(id, userData);
      
      // Update local state
      const index = this.state.users.findIndex(user => user.id === id);
      if (index !== -1) {
        this.state.users[index] = updatedUser;
      }
      
      if (this.state.selectedUser && this.state.selectedUser.id === id) {
        this.state.selectedUser = updatedUser;
      }
      
      console.log('User updated successfully:', updatedUser);
      this.showSuccess('User updated successfully');
    } catch (error) {
      console.error(`Error updating user ${id}:`, error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.updating = false;
    }
  }

  async deleteUser(id: number): Promise<void> {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.loading.deleting = true;
    this.clearMessages();

    try {
      console.log(`Deleting user ${id}...`);
      await this.apiService.deleteUser(id);
      
      // Remove from local state
      this.state.users = this.state.users.filter(user => user.id !== id);
      
      if (this.state.selectedUser && this.state.selectedUser.id === id) {
        this.state.selectedUser = null;
      }
      
      console.log('User deleted successfully');
      this.showSuccess('User deleted successfully');
    } catch (error) {
      console.error(`Error deleting user ${id}:`, error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.deleting = false;
    }
  }

  // Post operations
  async loadPosts(userId?: number): Promise<void> {
    this.loading.posts = true;
    this.clearMessages();

    try {
      console.log('Loading posts...', userId ? `for user ${userId}` : 'all posts');
      this.state.posts = await this.apiService.getPosts(userId);
      console.log('Posts loaded successfully:', this.state.posts);
      this.showSuccess('Posts loaded successfully');
    } catch (error) {
      console.error('Error loading posts:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.posts = false;
    }
  }

  async loadPostById(id: number): Promise<void> {
    this.loading.posts = true;
    this.clearMessages();

    try {
      console.log(`Loading post ${id}...`);
      this.state.selectedPost = await this.apiService.getPostById(id);
      console.log('Post loaded successfully:', this.state.selectedPost);
      this.showSuccess(`Post ${id} loaded successfully`);
    } catch (error) {
      console.error(`Error loading post ${id}:`, error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.posts = false;
    }
  }

  async createPost(): Promise<void> {
    if (!this.isValidPost(this.newPost)) {
      this.handleError({
        error: 'Validation failed',
        status: 400,
        statusText: 'Bad Request',
        message: 'Please fill in all required fields',
        timestamp: new Date()
      });
      return;
    }

    this.loading.creating = true;
    this.clearMessages();

    try {
      console.log('Creating post:', this.newPost);
      const createdPost = await this.apiService.createPost(this.newPost);
      
      // Add to local state
      this.state.posts.unshift(createdPost);
      
      // Reset form
      this.resetPostForm();
      
      console.log('Post created successfully:', createdPost);
      this.showSuccess('Post created successfully');
    } catch (error) {
      console.error('Error creating post:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.creating = false;
    }
  }

  // Comment operations
  async loadComments(postId?: number): Promise<void> {
    this.loading.comments = true;
    this.clearMessages();

    try {
      console.log('Loading comments...', postId ? `for post ${postId}` : 'all comments');
      this.state.comments = await this.apiService.getComments(postId);
      console.log('Comments loaded successfully:', this.state.comments);
      this.showSuccess('Comments loaded successfully');
    } catch (error) {
      console.error('Error loading comments:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.comments = false;
    }
  }

  // Search functionality
  async searchUsers(): Promise<void> {
    if (!this.state.searchQuery.trim()) {
      await this.loadUsers();
      return;
    }

    this.loading.users = true;
    this.clearMessages();

    try {
      console.log('Searching users:', this.state.searchQuery);
      this.state.users = await this.apiService.searchUsers(this.state.searchQuery);
      console.log('User search completed:', this.state.users);
      this.showSuccess(`Found ${this.state.users.length} users`);
    } catch (error) {
      console.error('Error searching users:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.users = false;
    }
  }

  clearSearch(): void {
    this.state.searchQuery = '';
    this.loadUsers();
  }

  // Pagination
  async goToPage(page: number): Promise<void> {
    if (page < 1 || page > this.state.totalPages || page === this.state.currentPage) {
      return;
    }
    await this.loadUsers(page);
  }

  async nextPage(): Promise<void> {
    await this.goToPage(this.state.currentPage + 1);
  }

  async previousPage(): Promise<void> {
    await this.goToPage(this.state.currentPage - 1);
  }

  // File upload
  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      this.selectedFile = target.files[0];
      console.log('File selected:', this.selectedFile.name);
    }
  }

  async uploadFile(): Promise<void> {
    if (!this.selectedFile) {
      this.handleError({
        error: 'No file selected',
        status: 400,
        statusText: 'Bad Request',
        message: 'Please select a file to upload',
        timestamp: new Date()
      });
      return;
    }

    this.loading.uploading = true;
    this.uploadProgress = 0;
    this.clearMessages();

    try {
      console.log('Uploading file:', this.selectedFile.name);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        this.uploadProgress += 10;
        if (this.uploadProgress >= 90) {
          clearInterval(progressInterval);
        }
      }, 200);

      const result = await this.apiService.uploadFile(this.selectedFile);
      
      clearInterval(progressInterval);
      this.uploadProgress = 100;
      
      console.log('File uploaded successfully:', result);
      this.showSuccess(`File uploaded successfully: ${result.data.fileId}`);
      
      // Reset file input
      this.selectedFile = null;
      
    } catch (error) {
      console.error('Error uploading file:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.uploading = false;
      setTimeout(() => {
        this.uploadProgress = 0;
      }, 2000);
    }
  }

  // Batch operations
  async batchCreateUsers(): Promise<void> {
    const sampleUsers: Partial<User>[] = [
      { name: 'Alice Johnson', email: 'alice@example.com', username: 'alice' },
      { name: 'Bob Smith', email: 'bob@example.com', username: 'bob' },
      { name: 'Charlie Brown', email: 'charlie@example.com', username: 'charlie' }
    ];

    this.loading.creating = true;
    this.clearMessages();

    try {
      console.log('Batch creating users:', sampleUsers);
      const createdUsers = await this.apiService.batchCreateUsers(sampleUsers);
      
      // Add to local state
      this.state.users.unshift(...createdUsers);
      
      console.log('Batch users created successfully:', createdUsers);
      this.showSuccess(`${createdUsers.length} users created successfully`);
    } catch (error) {
      console.error('Error batch creating users:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.creating = false;
    }
  }

  async batchDeleteUsers(): Promise<void> {
    const selectedUserIds = this.state.users
      .filter(user => user.id > 10) // Example: delete users with ID > 10
      .map(user => user.id);

    if (selectedUserIds.length === 0) {
      this.handleError({
        error: 'No users selected',
        status: 400,
        statusText: 'Bad Request',
        message: 'No users available for batch deletion',
        timestamp: new Date()
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete ${selectedUserIds.length} users?`)) {
      return;
    }

    this.loading.deleting = true;
    this.clearMessages();

    try {
      console.log('Batch deleting users:', selectedUserIds);
      await this.apiService.batchDeleteUsers(selectedUserIds);
      
      // Remove from local state
      this.state.users = this.state.users.filter(user => !selectedUserIds.includes(user.id));
      
      console.log('Batch users deleted successfully');
      this.showSuccess(`${selectedUserIds.length} users deleted successfully`);
    } catch (error) {
      console.error('Error batch deleting users:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.deleting = false;
    }
  }

  // Health check
  async performHealthCheck(): Promise<void> {
    this.clearMessages();

    try {
      console.log('Performing health check...');
      const health = await this.apiService.healthCheck();
      console.log('Health check completed:', health);
      this.showSuccess(`API is ${health.status} (v${health.version})`);
    } catch (error) {
      console.error('Health check failed:', error);
      this.handleError(error as HttpError);
    }
  }

  // Retry mechanism demonstration
  async retryFailedRequest(): Promise<void> {
    this.loading.users = true;
    this.clearMessages();

    try {
      console.log('Attempting request with retry mechanism...');
      
      const users = await this.apiService.retryRequest(
        () => this.apiService.getUsers(),
        3, // max retries
        1000 // initial delay
      );
      
      this.state.users = users;
      console.log('Request succeeded with retry:', users);
      this.showSuccess('Request completed successfully with retry mechanism');
    } catch (error) {
      console.error('Request failed even with retries:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.users = false;
    }
  }

  // Cache demonstration
  async loadUsersWithCache(): Promise<void> {
    this.loading.users = true;
    this.clearMessages();

    try {
      console.log('Loading users with cache...');
      
      const users = await this.apiService.getCachedData(
        'users_list',
        () => this.apiService.getUsers(),
        300000 // 5 minutes TTL
      );
      
      this.state.users = users;
      console.log('Users loaded with cache:', users);
      this.showSuccess('Users loaded (cached data may be used)');
    } catch (error) {
      console.error('Error loading users with cache:', error);
      this.handleError(error as HttpError);
    } finally {
      this.loading.users = false;
    }
  }

  clearCache(): void {
    this.apiService.clearCache();
    this.showSuccess('Cache cleared successfully');
  }

  // Validation helpers
  private isValidUser(user: Partial<User>): boolean {
    return !!(user.name && user.email && user.username);
  }

  private isValidPost(post: Partial<Post>): boolean {
    return !!(post.title && post.body && post.userId);
  }

  // Form reset methods
  private resetUserForm(): void {
    this.newUser = {
      name: '',
      email: '',
      username: '',
      phone: '',
      website: ''
    };
  }

  private resetPostForm(): void {
    this.newPost = {
      title: '',
      body: '',
      userId: 1
    };
  }

  // Message handling
  private handleError(error: HttpError): void {
    this.state.error = error;
    this.state.successMessage = '';
    console.error('Component error:', error);
  }

  private showSuccess(message: string): void {
    this.state.successMessage = message;
    this.state.error = null;
    
    // Auto-clear success message after 5 seconds
    setTimeout(() => {
      if (this.state.successMessage === message) {
        this.state.successMessage = '';
      }
    }, 5000);
  }

  private clearMessages(): void {
    this.state.error = null;
    this.state.successMessage = '';
  }

  // Event handlers
  onUserSelected(user: User): void {
    this.state.selectedUser = user;
    console.log('User selected:', user);
    
    // Load posts for selected user
    this.loadPosts(user.id);
  }

  onPostSelected(post: Post): void {
    this.state.selectedPost = post;
    console.log('Post selected:', post);
    
    // Load comments for selected post
    this.loadComments(post.id);
  }

  onSearchQueryChange(query: string): void {
    this.state.searchQuery = query;
    
    // Debounce search
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (query.trim()) {
        this.searchUsers();
      } else {
        this.loadUsers();
      }
    }, 500);
  }

  private searchTimeout: any;

  // Getters for template
  get hasUsers(): boolean {
    return this.state.users.length > 0;
  }

  get hasPosts(): boolean {
    return this.state.posts.length > 0;
  }

  get hasComments(): boolean {
    return this.state.comments.length > 0;
  }

  get isLoading(): boolean {
    return Object.values(this.loading).some(loading => loading);
  }

  get canGoToPreviousPage(): boolean {
    return this.state.currentPage > 1;
  }

  get canGoToNextPage(): boolean {
    return this.state.currentPage < this.state.totalPages;
  }

  get uploadProgressPercentage(): string {
    return `${this.uploadProgress}%`;
  }
}

// Template simulation
const template = `
<div class="http-client-container">
  <h2>HTTP Client Usage Examples</h2>

  <!-- Messages -->
  <div *ngIf="state.successMessage" class="success-message">
    {{ state.successMessage }}
  </div>
  
  <div *ngIf="state.error" class="error-message">
    <h4>Error {{ state.error.status }}: {{ state.error.statusText }}</h4>
    <p>{{ state.error.message }}</p>
  </div>

  <!-- Loading Indicator -->
  <div *ngIf="isLoading" class="loading-indicator">
    <div class="spinner"></div>
    <span>Loading...</span>
  </div>

  <!-- Actions Panel -->
  <div class="actions-panel">
    <button (click)="loadUsers()" [disabled]="loading.users">
      Reload Users
    </button>
    <button (click)="performHealthCheck()">
      Health Check
    </button>
    <button (click)="retryFailedRequest()" [disabled]="loading.users">
      Test Retry Mechanism
    </button>
    <button (click)="loadUsersWithCache()" [disabled]="loading.users">
      Load with Cache
    </button>
    <button (click)="clearCache()">
      Clear Cache
    </button>
  </div>

  <!-- Search -->
  <div class="search-section">
    <input 
      type="text" 
      [(ngModel)]="state.searchQuery"
      (input)="onSearchQueryChange($event.target.value)"
      placeholder="Search users..."
      class="search-input">
    <button (click)="clearSearch()" *ngIf="state.searchQuery">
      Clear
    </button>
  </div>

  <!-- Users Section -->
  <div class="users-section">
    <h3>Users</h3>
    
    <!-- Pagination -->
    <div class="pagination" *ngIf="state.totalPages > 1">
      <button (click)="previousPage()" [disabled]="!canGoToPreviousPage">
        Previous
      </button>
      <span>Page {{ state.currentPage }} of {{ state.totalPages }}</span>
      <button (click)="nextPage()" [disabled]="!canGoToNextPage">
        Next
      </button>
    </div>

    <!-- User List -->
    <div class="user-list" *ngIf="hasUsers">
      <div 
        *ngFor="let user of state.users" 
        class="user-item"
        [class.selected]="state.selectedUser?.id === user.id"
        (click)="onUserSelected(user)">
        <h4>{{ user.name }}</h4>
        <p>{{ user.email }} | @{{ user.username }}</p>
        <div class="user-actions">
          <button (click)="loadUserById(user.id); $event.stopPropagation()">
            View Details
          </button>
          <button (click)="deleteUser(user.id); $event.stopPropagation()" 
                  [disabled]="loading.deleting">
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Create User Form -->
    <div class="create-user-form">
      <h4>Create New User</h4>
      <input [(ngModel)]="newUser.name" placeholder="Name" required>
      <input [(ngModel)]="newUser.email" placeholder="Email" type="email" required>
      <input [(ngModel)]="newUser.username" placeholder="Username" required>
      <input [(ngModel)]="newUser.phone" placeholder="Phone">
      <input [(ngModel)]="newUser.website" placeholder="Website">
      <button (click)="createUser()" [disabled]="loading.creating">
        Create User
      </button>
    </div>

    <!-- Batch Operations -->
    <div class="batch-operations">
      <h4>Batch Operations</h4>
      <button (click)="batchCreateUsers()" [disabled]="loading.creating">
        Create Sample Users
      </button>
      <button (click)="batchDeleteUsers()" [disabled]="loading.deleting">
        Delete Test Users
      </button>
    </div>
  </div>

  <!-- Posts Section -->
  <div class="posts-section" *ngIf="state.selectedUser">
    <h3>Posts for {{ state.selectedUser.name }}</h3>
    
    <div class="post-list" *ngIf="hasPosts">
      <div 
        *ngFor="let post of state.posts" 
        class="post-item"
        [class.selected]="state.selectedPost?.id === post.id"
        (click)="onPostSelected(post)">
        <h4>{{ post.title }}</h4>
        <p>{{ post.body }}</p>
      </div>
    </div>

    <!-- Create Post Form -->
    <div class="create-post-form">
      <h4>Create New Post</h4>
      <input [(ngModel)]="newPost.title" placeholder="Post Title" required>
      <textarea [(ngModel)]="newPost.body" placeholder="Post Content" required></textarea>
      <button (click)="createPost()" [disabled]="loading.creating">
        Create Post
      </button>
    </div>
  </div>

  <!-- Comments Section -->
  <div class="comments-section" *ngIf="state.selectedPost">
    <h3>Comments for "{{ state.selectedPost.title }}"</h3>
    
    <div class="comment-list" *ngIf="hasComments">
      <div *ngFor="let comment of state.comments" class="comment-item">
        <h5>{{ comment.name }}</h5>
        <p class="comment-email">{{ comment.email }}</p>
        <p>{{ comment.body }}</p>
      </div>
    </div>
  </div>

  <!-- File Upload Section -->
  <div class="file-upload-section">
    <h3>File Upload</h3>
    <input type="file" (change)="onFileSelected($event)" #fileInput>
    <button (click)="uploadFile()" [disabled]="!selectedFile || loading.uploading">
      Upload File
    </button>
    
    <div *ngIf="loading.uploading" class="upload-progress">
      <div class="progress-bar">
        <div class="progress-fill" [style.width]="uploadProgressPercentage"></div>
      </div>
      <span>{{ uploadProgressPercentage }}</span>
    </div>
  </div>
</div>
`;

// Styles simulation
const styles = `
.http-client-container {
  max-width: 1200px;
  margin: 20px auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.loading-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.actions-panel {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.actions-panel button {
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.actions-panel button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.search-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.user-list, .post-list, .comment-list {
  display: grid;
  gap: 10px;
  margin-bottom: 20px;
}

.user-item, .post-item, .comment-item {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-item:hover, .post-item:hover {
  background-color: #f8f9fa;
}

.user-item.selected, .post-item.selected {
  background-color: #e3f2fd;
  border-color: #007bff;
}

.user-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.user-actions button {
  padding: 4px 8px;
  font-size: 12px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.create-user-form, .create-post-form {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
}

.create-user-form input, .create-post-form input, .create-post-form textarea {
  width: 100%;
  padding: 8px;
  margin-bottom: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.create-post-form textarea {
  height: 100px;
  resize: vertical;
}

.batch-operations {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
}

.batch-operations button {
  margin-right: 10px;
  padding: 8px 16px;
  background-color: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.file-upload-section {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
}

.upload-progress {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 20px;
  background-color: #f3f3f3;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #007bff;
  transition: width 0.3s ease;
}

.comment-email {
  font-size: 12px;
  color: #666;
  margin: 5px 0;
}
`;

export { 
  HttpClientUsageComponent,
  LoadingState,
  ComponentState,
  template,
  styles 
};