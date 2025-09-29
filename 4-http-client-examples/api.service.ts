// HTTP Client Service - Angular Interview Example
// Demonstrates: HttpClient, HTTP methods, error handling, interceptors, observables

interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  phone: string;
  website: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

interface Comment {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  timestamp: Date;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface HttpError {
  error: any;
  status: number;
  statusText: string;
  message: string;
  timestamp: Date;
}

// HTTP Options interface
interface RequestOptions {
  headers?: { [key: string]: string };
  params?: { [key: string]: string | number | boolean };
  observe?: 'body' | 'response' | 'events';
  responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
  reportProgress?: boolean;
  withCredentials?: boolean;
}

// Simulated HttpClient (in real Angular, this would be injected)
class MockHttpClient {
  private baseUrl = 'https://jsonplaceholder.typicode.com';

  // Simulate HTTP methods
  get<T>(url: string, options?: RequestOptions): Promise<T> {
    return this.simulateRequest<T>('GET', url, null, options);
  }

  post<T>(url: string, body: any, options?: RequestOptions): Promise<T> {
    return this.simulateRequest<T>('POST', url, body, options);
  }

  put<T>(url: string, body: any, options?: RequestOptions): Promise<T> {
    return this.simulateRequest<T>('PUT', url, body, options);
  }

  patch<T>(url: string, body: any, options?: RequestOptions): Promise<T> {
    return this.simulateRequest<T>('PATCH', url, body, options);
  }

  delete<T>(url: string, options?: RequestOptions): Promise<T> {
    return this.simulateRequest<T>('DELETE', url, null, options);
  }

  private async simulateRequest<T>(
    method: string, 
    url: string, 
    body: any, 
    options?: RequestOptions
  ): Promise<T> {
    console.log(`${method} ${url}`, { body, options });
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    
    // Simulate different responses based on URL
    if (url.includes('/users')) {
      return this.getMockUsers() as T;
    } else if (url.includes('/posts')) {
      return this.getMockPosts() as T;
    } else if (url.includes('/comments')) {
      return this.getMockComments() as T;
    }
    
    return {} as T;
  }

  private getMockUsers(): User[] {
    return [
      {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        username: 'johndoe',
        phone: '1234567890',
        website: 'john.example.com',
        address: {
          street: '123 Main St',
          suite: 'Apt 1',
          city: 'New York',
          zipcode: '10001',
          geo: { lat: '40.7128', lng: '-74.0060' }
        },
        company: {
          name: 'Acme Corp',
          catchPhrase: 'Innovation at its best',
          bs: 'synergistic solutions'
        }
      }
    ];
  }

  private getMockPosts(): Post[] {
    return [
      {
        id: 1,
        userId: 1,
        title: 'Sample Post',
        body: 'This is a sample post content.'
      }
    ];
  }

  private getMockComments(): Comment[] {
    return [
      {
        id: 1,
        postId: 1,
        name: 'Sample Comment',
        email: 'commenter@example.com',
        body: 'This is a sample comment.'
      }
    ];
  }
}

// Main API Service
class ApiService {
  private http = new MockHttpClient();
  private baseUrl = 'https://jsonplaceholder.typicode.com';
  private apiVersion = 'v1';

  constructor() {
    console.log('ApiService initialized');
  }

  // User-related API calls
  async getUsers(): Promise<User[]> {
    try {
      console.log('Fetching users...');
      const users = await this.http.get<User[]>(`${this.baseUrl}/users`);
      console.log('Users fetched successfully:', users);
      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw this.handleError(error);
    }
  }

  async getUserById(id: number): Promise<User> {
    try {
      console.log(`Fetching user with id: ${id}`);
      const user = await this.http.get<User>(`${this.baseUrl}/users/${id}`);
      console.log('User fetched successfully:', user);
      return user;
    } catch (error) {
      console.error(`Error fetching user ${id}:`, error);
      throw this.handleError(error);
    }
  }

  async createUser(userData: Partial<User>): Promise<User> {
    try {
      console.log('Creating user:', userData);
      const newUser = await this.http.post<User>(`${this.baseUrl}/users`, userData);
      console.log('User created successfully:', newUser);
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw this.handleError(error);
    }
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    try {
      console.log(`Updating user ${id}:`, userData);
      const updatedUser = await this.http.put<User>(`${this.baseUrl}/users/${id}`, userData);
      console.log('User updated successfully:', updatedUser);
      return updatedUser;
    } catch (error) {
      console.error(`Error updating user ${id}:`, error);
      throw this.handleError(error);
    }
  }

  async patchUser(id: number, userData: Partial<User>): Promise<User> {
    try {
      console.log(`Patching user ${id}:`, userData);
      const patchedUser = await this.http.patch<User>(`${this.baseUrl}/users/${id}`, userData);
      console.log('User patched successfully:', patchedUser);
      return patchedUser;
    } catch (error) {
      console.error(`Error patching user ${id}:`, error);
      throw this.handleError(error);
    }
  }

  async deleteUser(id: number): Promise<void> {
    try {
      console.log(`Deleting user ${id}`);
      await this.http.delete(`${this.baseUrl}/users/${id}`);
      console.log('User deleted successfully');
    } catch (error) {
      console.error(`Error deleting user ${id}:`, error);
      throw this.handleError(error);
    }
  }

  // Post-related API calls
  async getPosts(userId?: number): Promise<Post[]> {
    try {
      const url = userId 
        ? `${this.baseUrl}/users/${userId}/posts`
        : `${this.baseUrl}/posts`;
      
      console.log('Fetching posts from:', url);
      const posts = await this.http.get<Post[]>(url);
      console.log('Posts fetched successfully:', posts);
      return posts;
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw this.handleError(error);
    }
  }

  async getPostById(id: number): Promise<Post> {
    try {
      console.log(`Fetching post with id: ${id}`);
      const post = await this.http.get<Post>(`${this.baseUrl}/posts/${id}`);
      console.log('Post fetched successfully:', post);
      return post;
    } catch (error) {
      console.error(`Error fetching post ${id}:`, error);
      throw this.handleError(error);
    }
  }

  async createPost(postData: Partial<Post>): Promise<Post> {
    try {
      console.log('Creating post:', postData);
      const newPost = await this.http.post<Post>(`${this.baseUrl}/posts`, postData);
      console.log('Post created successfully:', newPost);
      return newPost;
    } catch (error) {
      console.error('Error creating post:', error);
      throw this.handleError(error);
    }
  }

  // Comment-related API calls
  async getComments(postId?: number): Promise<Comment[]> {
    try {
      const url = postId 
        ? `${this.baseUrl}/posts/${postId}/comments`
        : `${this.baseUrl}/comments`;
      
      console.log('Fetching comments from:', url);
      const comments = await this.http.get<Comment[]>(url);
      console.log('Comments fetched successfully:', comments);
      return comments;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw this.handleError(error);
    }
  }

  // Advanced API methods with custom headers and parameters
  async getUsersWithPagination(page: number = 1, limit: number = 10): Promise<PaginatedResponse<User>> {
    try {
      const params = { page: page.toString(), limit: limit.toString() };
      const options: RequestOptions = {
        params,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      };

      console.log('Fetching paginated users:', { page, limit });
      const users = await this.http.get<User[]>(`${this.baseUrl}/users`, options);
      
      // Simulate pagination response
      const paginatedResponse: PaginatedResponse<User> = {
        data: users,
        total: 100, // Simulated total
        page,
        limit,
        totalPages: Math.ceil(100 / limit)
      };

      console.log('Paginated users fetched successfully:', paginatedResponse);
      return paginatedResponse;
    } catch (error) {
      console.error('Error fetching paginated users:', error);
      throw this.handleError(error);
    }
  }

  async searchUsers(query: string): Promise<User[]> {
    try {
      const params = { q: query };
      const options: RequestOptions = { params };

      console.log('Searching users with query:', query);
      const users = await this.http.get<User[]>(`${this.baseUrl}/users`, options);
      
      // Simulate search filtering
      const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase()) ||
        user.username.toLowerCase().includes(query.toLowerCase())
      );

      console.log('User search completed:', filteredUsers);
      return filteredUsers;
    } catch (error) {
      console.error('Error searching users:', error);
      throw this.handleError(error);
    }
  }

  // File upload simulation
  async uploadFile(file: File, uploadUrl?: string): Promise<ApiResponse<{ fileId: string; url: string }>> {
    try {
      console.log('Uploading file:', file.name);
      
      // Simulate FormData creation
      const formData = new FormData();
      formData.append('file', file);
      formData.append('timestamp', new Date().toISOString());

      const url = uploadUrl || `${this.baseUrl}/upload`;
      
      // Simulate file upload with progress
      await this.simulateUploadProgress();

      const response: ApiResponse<{ fileId: string; url: string }> = {
        data: {
          fileId: `file_${Date.now()}`,
          url: `https://example.com/files/${file.name}`
        },
        message: 'File uploaded successfully',
        success: true,
        timestamp: new Date()
      };

      console.log('File uploaded successfully:', response);
      return response;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw this.handleError(error);
    }
  }

  // Batch operations
  async batchCreateUsers(users: Partial<User>[]): Promise<User[]> {
    try {
      console.log('Batch creating users:', users);
      
      const batchData = {
        users,
        batchId: `batch_${Date.now()}`,
        timestamp: new Date().toISOString()
      };

      const createdUsers = await this.http.post<User[]>(`${this.baseUrl}/users/batch`, batchData);
      console.log('Batch users created successfully:', createdUsers);
      return createdUsers;
    } catch (error) {
      console.error('Error batch creating users:', error);
      throw this.handleError(error);
    }
  }

  async batchDeleteUsers(userIds: number[]): Promise<void> {
    try {
      console.log('Batch deleting users:', userIds);
      
      const batchData = {
        userIds,
        batchId: `batch_delete_${Date.now()}`,
        timestamp: new Date().toISOString()
      };

      await this.http.post(`${this.baseUrl}/users/batch-delete`, batchData);
      console.log('Batch users deleted successfully');
    } catch (error) {
      console.error('Error batch deleting users:', error);
      throw this.handleError(error);
    }
  }

  // Health check and status methods
  async healthCheck(): Promise<{ status: string; timestamp: Date; version: string }> {
    try {
      console.log('Performing health check...');
      const health = await this.http.get<{ status: string; timestamp: Date; version: string }>(`${this.baseUrl}/health`);
      
      // Simulate health response
      const healthResponse = {
        status: 'healthy',
        timestamp: new Date(),
        version: this.apiVersion
      };

      console.log('Health check completed:', healthResponse);
      return healthResponse;
    } catch (error) {
      console.error('Health check failed:', error);
      throw this.handleError(error);
    }
  }

  // Error handling
  private handleError(error: any): HttpError {
    const httpError: HttpError = {
      error: error.error || error,
      status: error.status || 0,
      statusText: error.statusText || 'Unknown Error',
      message: this.getErrorMessage(error),
      timestamp: new Date()
    };

    console.error('HTTP Error:', httpError);
    return httpError;
  }

  private getErrorMessage(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }

    switch (error.status) {
      case 0:
        return 'Network error - please check your connection';
      case 400:
        return 'Bad request - please check your input';
      case 401:
        return 'Unauthorized - please log in';
      case 403:
        return 'Forbidden - you do not have permission';
      case 404:
        return 'Not found - the requested resource does not exist';
      case 409:
        return 'Conflict - the resource already exists';
      case 422:
        return 'Validation error - please check your input';
      case 429:
        return 'Too many requests - please try again later';
      case 500:
        return 'Internal server error - please try again later';
      case 502:
        return 'Bad gateway - service temporarily unavailable';
      case 503:
        return 'Service unavailable - please try again later';
      case 504:
        return 'Gateway timeout - request took too long';
      default:
        return `HTTP Error ${error.status}: ${error.statusText || 'Unknown error'}`;
    }
  }

  // Utility methods
  private async simulateUploadProgress(): Promise<void> {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const progress = (i / steps) * 100;
      console.log(`Upload progress: ${progress.toFixed(0)}%`);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  // Request retry mechanism
  async retryRequest<T>(
    requestFn: () => Promise<T>, 
    maxRetries: number = 3, 
    delay: number = 1000
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${maxRetries}`);
        return await requestFn();
      } catch (error) {
        lastError = error;
        console.warn(`Attempt ${attempt} failed:`, error);
        
        if (attempt < maxRetries) {
          const retryDelay = delay * Math.pow(2, attempt - 1); // Exponential backoff
          console.log(`Retrying in ${retryDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }
    
    console.error(`All ${maxRetries} attempts failed`);
    throw lastError;
  }

  // Cache management
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  async getCachedData<T>(
    key: string, 
    fetchFn: () => Promise<T>, 
    ttlMs: number = 300000 // 5 minutes default
  ): Promise<T> {
    const cached = this.cache.get(key);
    const now = Date.now();

    if (cached && (now - cached.timestamp) < cached.ttl) {
      console.log(`Cache hit for key: ${key}`);
      return cached.data;
    }

    console.log(`Cache miss for key: ${key}, fetching fresh data`);
    try {
      const data = await fetchFn();
      this.cache.set(key, {
        data,
        timestamp: now,
        ttl: ttlMs
      });
      return data;
    } catch (error) {
      // If we have stale cached data, return it as fallback
      if (cached) {
        console.warn(`Fetch failed, returning stale cache for key: ${key}`);
        return cached.data;
      }
      throw error;
    }
  }

  clearCache(key?: string): void {
    if (key) {
      this.cache.delete(key);
      console.log(`Cache cleared for key: ${key}`);
    } else {
      this.cache.clear();
      console.log('All cache cleared');
    }
  }
}

// HTTP Interceptor simulation
class HttpInterceptor {
  static addAuthToken(request: any): any {
    const token = localStorage.getItem('authToken');
    if (token) {
      request.headers = {
        ...request.headers,
        'Authorization': `Bearer ${token}`
      };
    }
    return request;
  }

  static addRequestId(request: any): any {
    request.headers = {
      ...request.headers,
      'X-Request-ID': `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    return request;
  }

  static logRequest(request: any): any {
    console.log('HTTP Request:', {
      method: request.method,
      url: request.url,
      headers: request.headers,
      body: request.body
    });
    return request;
  }

  static handleResponse(response: any): any {
    console.log('HTTP Response:', {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: response.data
    });
    return response;
  }

  static handleError(error: any): any {
    console.error('HTTP Error Intercepted:', error);
    
    // Global error handling
    if (error.status === 401) {
      console.log('Unauthorized - redirecting to login');
      // In real app: this.router.navigate(['/login']);
    } else if (error.status === 403) {
      console.log('Forbidden - showing access denied message');
      // In real app: show toast or modal
    }
    
    return error;
  }
}

export { 
  ApiService, 
  HttpInterceptor,
  User, 
  Post, 
  Comment, 
  ApiResponse, 
  PaginatedResponse, 
  HttpError,
  RequestOptions
};