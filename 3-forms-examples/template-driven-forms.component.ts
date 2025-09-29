// Template-Driven Forms Component - Angular Interview Example
// Demonstrates: ngModel, template reference variables, validation, two-way binding

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  contactMethod: 'email' | 'phone' | 'both';
  agreeToTerms: boolean;
  subscribeNewsletter: boolean;
}

interface FormSubmissionResult {
  success: boolean;
  message: string;
  data?: ContactForm;
  errors?: string[];
}

class TemplateDrivenFormsComponent {
  // Form model
  contactForm: ContactForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    priority: 'medium',
    contactMethod: 'email',
    agreeToTerms: false,
    subscribeNewsletter: false
  };

  // Form state
  isSubmitting: boolean = false;
  submitAttempted: boolean = false;
  submissionResult: FormSubmissionResult | null = null;

  // Options for select/radio inputs
  priorityOptions = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' }
  ];

  contactMethodOptions = [
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'both', label: 'Both Email and Phone' }
  ];

  subjectOptions = [
    'General Inquiry',
    'Technical Support',
    'Billing Question',
    'Feature Request',
    'Bug Report',
    'Other'
  ];

  constructor() {}

  ngOnInit(): void {
    console.log('TemplateDrivenFormsComponent initialized');
    this.loadSampleData();
  }

  // Form submission handler
  async onSubmit(form: any): Promise<void> {
    this.submitAttempted = true;
    this.submissionResult = null;

    console.log('Form submission attempted');
    console.log('Form valid:', form.valid);
    console.log('Form value:', form.value);
    console.log('Form errors:', this.getFormErrors(form));

    if (form.invalid) {
      this.submissionResult = {
        success: false,
        message: 'Please correct the errors in the form',
        errors: this.getFormErrors(form)
      };
      return;
    }

    if (!this.contactForm.agreeToTerms) {
      this.submissionResult = {
        success: false,
        message: 'You must agree to the terms and conditions',
        errors: ['Terms and conditions not accepted']
      };
      return;
    }

    this.isSubmitting = true;

    try {
      // Simulate API call
      await this.delay(2000);

      // Simulate successful submission
      this.submissionResult = {
        success: true,
        message: 'Your message has been sent successfully!',
        data: { ...this.contactForm }
      };

      console.log('Form submitted successfully:', this.contactForm);

      // Reset form after successful submission
      this.resetForm(form);

    } catch (error) {
      console.error('Form submission error:', error);
      this.submissionResult = {
        success: false,
        message: 'An error occurred while sending your message. Please try again.',
        errors: ['Network error']
      };
    } finally {
      this.isSubmitting = false;
    }
  }

  // Form reset
  resetForm(form: any): void {
    // Reset the form model
    this.contactForm = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      priority: 'medium',
      contactMethod: 'email',
      agreeToTerms: false,
      subscribeNewsletter: false
    };

    // Reset form state
    this.submitAttempted = false;
    this.submissionResult = null;

    // Reset Angular form state
    if (form) {
      form.resetForm();
    }

    console.log('Form reset');
  }

  // Validation helpers
  isFieldInvalid(field: any): boolean {
    return field && field.invalid && (field.dirty || field.touched || this.submitAttempted);
  }

  getFieldError(field: any): string {
    if (!field || !field.errors) return '';

    const errors = field.errors;
    
    if (errors.required) return 'This field is required';
    if (errors.email) return 'Please enter a valid email address';
    if (errors.minlength) return `Minimum length is ${errors.minlength.requiredLength} characters`;
    if (errors.maxlength) return `Maximum length is ${errors.maxlength.requiredLength} characters`;
    if (errors.pattern) return 'Please enter a valid format';
    if (errors.min) return `Minimum value is ${errors.min.min}`;
    if (errors.max) return `Maximum value is ${errors.max.max}`;

    return 'Invalid input';
  }

  private getFormErrors(form: any): string[] {
    const errors: string[] = [];
    
    if (!form || !form.controls) return errors;

    Object.keys(form.controls).forEach(key => {
      const control = form.controls[key];
      if (control.invalid) {
        const fieldErrors = Object.keys(control.errors || {});
        fieldErrors.forEach(error => {
          errors.push(`${key}: ${error}`);
        });
      }
    });

    return errors;
  }

  // Event handlers
  onNameChange(value: string): void {
    console.log('Name changed:', value);
    // Custom validation or processing can be added here
  }

  onEmailChange(value: string): void {
    console.log('Email changed:', value);
    // Could trigger async validation here
  }

  onPriorityChange(value: string): void {
    console.log('Priority changed:', value);
    // Could update other form fields based on priority
  }

  onContactMethodChange(value: string): void {
    console.log('Contact method changed:', value);
    
    // Clear phone if email-only is selected
    if (value === 'email') {
      // Note: In real Angular, this would be handled differently
      console.log('Phone field should be cleared for email-only contact');
    }
  }

  onSubjectChange(value: string): void {
    console.log('Subject changed:', value);
    
    // Auto-populate message based on subject
    if (value === 'Technical Support') {
      this.contactForm.message = 'Please describe the technical issue you are experiencing:\n\n';
    } else if (value === 'Bug Report') {
      this.contactForm.message = 'Bug Description:\n\nSteps to Reproduce:\n1. \n2. \n3. \n\nExpected Result:\n\nActual Result:\n\n';
    }
  }

  // Utility methods
  private loadSampleData(): void {
    // Uncomment to pre-populate form with sample data
    /*
    this.contactForm = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '1234567890',
      subject: 'General Inquiry',
      message: 'This is a sample message.',
      priority: 'medium',
      contactMethod: 'email',
      agreeToTerms: false,
      subscribeNewsletter: true
    };
    */
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Template helper methods
  get isFormValid(): boolean {
    return this.contactForm.name.trim() !== '' &&
           this.contactForm.email.trim() !== '' &&
           this.isValidEmail(this.contactForm.email) &&
           this.contactForm.subject.trim() !== '' &&
           this.contactForm.message.trim() !== '' &&
           this.contactForm.agreeToTerms;
  }

  get shouldShowPhoneField(): boolean {
    return this.contactForm.contactMethod === 'phone' || this.contactForm.contactMethod === 'both';
  }

  get characterCount(): number {
    return this.contactForm.message.length;
  }

  get maxCharacters(): number {
    return 1000;
  }

  get remainingCharacters(): number {
    return this.maxCharacters - this.characterCount;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Form field validation methods (for template use)
  validateName(name: string): boolean {
    return name.trim().length >= 2;
  }

  validateEmail(email: string): boolean {
    return this.isValidEmail(email);
  }

  validatePhone(phone: string): boolean {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
  }

  validateMessage(message: string): boolean {
    return message.trim().length >= 10 && message.length <= this.maxCharacters;
  }

  // Custom validation messages
  getNameValidationMessage(): string {
    if (this.contactForm.name.length === 0) return 'Name is required';
    if (this.contactForm.name.length < 2) return 'Name must be at least 2 characters';
    return '';
  }

  getEmailValidationMessage(): string {
    if (this.contactForm.email.length === 0) return 'Email is required';
    if (!this.isValidEmail(this.contactForm.email)) return 'Please enter a valid email address';
    return '';
  }

  getPhoneValidationMessage(): string {
    if (this.shouldShowPhoneField && this.contactForm.phone.length === 0) {
      return 'Phone number is required for this contact method';
    }
    if (this.contactForm.phone.length > 0 && !this.validatePhone(this.contactForm.phone)) {
      return 'Please enter a valid 10-digit phone number';
    }
    return '';
  }

  getMessageValidationMessage(): string {
    if (this.contactForm.message.length === 0) return 'Message is required';
    if (this.contactForm.message.length < 10) return 'Message must be at least 10 characters';
    if (this.contactForm.message.length > this.maxCharacters) return `Message cannot exceed ${this.maxCharacters} characters`;
    return '';
  }
}

// Template simulation
const template = `
<div class="template-form-container">
  <h2>Contact Us (Template-Driven Form)</h2>
  
  <form #contactFormRef="ngForm" (ngSubmit)="onSubmit(contactFormRef)" novalidate>
    
    <!-- Name Field -->
    <div class="form-group">
      <label for="name">Full Name *</label>
      <input 
        id="name"
        name="name"
        type="text"
        [(ngModel)]="contactForm.name"
        (ngModelChange)="onNameChange($event)"
        #nameField="ngModel"
        required
        minlength="2"
        maxlength="50"
        [class.error]="isFieldInvalid(nameField)"
        placeholder="Enter your full name">
      
      <div class="error-message" *ngIf="isFieldInvalid(nameField)">
        {{ getFieldError(nameField) }}
      </div>
    </div>

    <!-- Email Field -->
    <div class="form-group">
      <label for="email">Email Address *</label>
      <input 
        id="email"
        name="email"
        type="email"
        [(ngModel)]="contactForm.email"
        (ngModelChange)="onEmailChange($event)"
        #emailField="ngModel"
        required
        email
        [class.error]="isFieldInvalid(emailField)"
        placeholder="Enter your email address">
      
      <div class="error-message" *ngIf="isFieldInvalid(emailField)">
        {{ getFieldError(emailField) }}
      </div>
    </div>

    <!-- Contact Method Selection -->
    <div class="form-group">
      <label>Preferred Contact Method *</label>
      <div class="radio-group">
        <label *ngFor="let method of contactMethodOptions">
          <input 
            type="radio" 
            name="contactMethod"
            [(ngModel)]="contactForm.contactMethod"
            (ngModelChange)="onContactMethodChange($event)"
            [value]="method.value">
          {{ method.label }}
        </label>
      </div>
    </div>

    <!-- Phone Field (Conditional) -->
    <div class="form-group" *ngIf="shouldShowPhoneField">
      <label for="phone">Phone Number *</label>
      <input 
        id="phone"
        name="phone"
        type="tel"
        [(ngModel)]="contactForm.phone"
        #phoneField="ngModel"
        [required]="shouldShowPhoneField"
        pattern="[0-9]{10}"
        [class.error]="isFieldInvalid(phoneField)"
        placeholder="1234567890">
      
      <div class="error-message" *ngIf="isFieldInvalid(phoneField)">
        {{ getFieldError(phoneField) }}
      </div>
    </div>

    <!-- Subject Field -->
    <div class="form-group">
      <label for="subject">Subject *</label>
      <select 
        id="subject"
        name="subject"
        [(ngModel)]="contactForm.subject"
        (ngModelChange)="onSubjectChange($event)"
        #subjectField="ngModel"
        required
        [class.error]="isFieldInvalid(subjectField)">
        
        <option value="">Select a subject</option>
        <option *ngFor="let subject of subjectOptions" [value]="subject">
          {{ subject }}
        </option>
      </select>
      
      <div class="error-message" *ngIf="isFieldInvalid(subjectField)">
        {{ getFieldError(subjectField) }}
      </div>
    </div>

    <!-- Priority Field -->
    <div class="form-group">
      <label for="priority">Priority</label>
      <select 
        id="priority"
        name="priority"
        [(ngModel)]="contactForm.priority"
        (ngModelChange)="onPriorityChange($event)">
        
        <option *ngFor="let priority of priorityOptions" [value]="priority.value">
          {{ priority.label }}
        </option>
      </select>
    </div>

    <!-- Message Field -->
    <div class="form-group">
      <label for="message">Message *</label>
      <textarea 
        id="message"
        name="message"
        [(ngModel)]="contactForm.message"
        #messageField="ngModel"
        required
        minlength="10"
        [maxlength]="maxCharacters"
        [class.error]="isFieldInvalid(messageField)"
        placeholder="Enter your message here..."
        rows="6"></textarea>
      
      <div class="character-count">
        {{ characterCount }} / {{ maxCharacters }} characters
        <span *ngIf="remainingCharacters < 100" class="warning">
          ({{ remainingCharacters }} remaining)
        </span>
      </div>
      
      <div class="error-message" *ngIf="isFieldInvalid(messageField)">
        {{ getFieldError(messageField) }}
      </div>
    </div>

    <!-- Checkboxes -->
    <div class="form-group checkbox-group">
      <label>
        <input 
          type="checkbox" 
          name="agreeToTerms"
          [(ngModel)]="contactForm.agreeToTerms"
          #termsField="ngModel"
          required>
        I agree to the <a href="#" target="_blank">Terms and Conditions</a> *
      </label>
      <div class="error-message" *ngIf="isFieldInvalid(termsField)">
        You must agree to the terms and conditions
      </div>
    </div>

    <div class="form-group checkbox-group">
      <label>
        <input 
          type="checkbox" 
          name="subscribeNewsletter"
          [(ngModel)]="contactForm.subscribeNewsletter">
        Subscribe to our newsletter for updates
      </label>
    </div>

    <!-- Form Actions -->
    <div class="form-actions">
      <button 
        type="submit" 
        [disabled]="contactFormRef.invalid || isSubmitting || !contactForm.agreeToTerms"
        class="submit-btn">
        <span *ngIf="isSubmitting">Sending...</span>
        <span *ngIf="!isSubmitting">Send Message</span>
      </button>
      
      <button 
        type="button" 
        (click)="resetForm(contactFormRef)"
        [disabled]="isSubmitting"
        class="reset-btn">
        Reset Form
      </button>
    </div>

    <!-- Submission Result -->
    <div *ngIf="submissionResult" class="submission-result">
      <div [class]="submissionResult.success ? 'success-message' : 'error-message'">
        <h4>{{ submissionResult.success ? 'Success!' : 'Error' }}</h4>
        <p>{{ submissionResult.message }}</p>
        <ul *ngIf="submissionResult.errors && submissionResult.errors.length > 0">
          <li *ngFor="let error of submissionResult.errors">{{ error }}</li>
        </ul>
      </div>
    </div>

    <!-- Form Debug Info (Development Only) -->
    <div class="form-debug" *ngIf="!contactFormRef.valid && submitAttempted">
      <h4>Form Debug Info:</h4>
      <p>Form Valid: {{ contactFormRef.valid }}</p>
      <p>Form Touched: {{ contactFormRef.touched }}</p>
      <p>Form Dirty: {{ contactFormRef.dirty }}</p>
      <p>Form Submitted: {{ contactFormRef.submitted }}</p>
      
      <h5>Field Status:</h5>
      <ul>
        <li>Name: Valid={{ nameField.valid }}, Touched={{ nameField.touched }}, Dirty={{ nameField.dirty }}</li>
        <li>Email: Valid={{ emailField.valid }}, Touched={{ emailField.touched }}, Dirty={{ emailField.dirty }}</li>
        <li>Subject: Valid={{ subjectField.valid }}, Touched={{ subjectField.touched }}, Dirty={{ subjectField.dirty }}</li>
        <li>Message: Valid={{ messageField.valid }}, Touched={{ messageField.touched }}, Dirty={{ messageField.dirty }}</li>
        <li>Terms: Valid={{ termsField.valid }}, Touched={{ termsField.touched }}, Dirty={{ termsField.dirty }}</li>
      </ul>
    </div>
  </form>
</div>
`;

// Styles simulation
const styles = `
.template-form-container {
  max-width: 600px;
  margin: 20px auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.form-group input.error,
.form-group select.error,
.form-group textarea.error {
  border-color: #dc3545;
  background-color: #fff5f5;
}

.error-message {
  color: #dc3545;
  font-size: 14px;
  margin-top: 5px;
}

.radio-group {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.radio-group label {
  display: flex;
  align-items: center;
  font-weight: normal;
  margin-bottom: 0;
}

.radio-group input {
  width: auto;
  margin-right: 5px;
}

.checkbox-group label {
  display: flex;
  align-items: flex-start;
  font-weight: normal;
}

.checkbox-group input {
  width: auto;
  margin-right: 10px;
  margin-top: 2px;
}

.character-count {
  text-align: right;
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}

.character-count .warning {
  color: #ffc107;
  font-weight: bold;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

.submit-btn {
  background-color: #007bff;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.submit-btn:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.reset-btn {
  background-color: #6c757d;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.reset-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submission-result {
  margin-top: 20px;
  padding: 15px;
  border-radius: 4px;
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.form-debug {
  margin-top: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  font-size: 14px;
}

.form-debug h4,
.form-debug h5 {
  margin-top: 0;
}

.form-debug ul {
  margin-bottom: 0;
}
`;

export { 
  TemplateDrivenFormsComponent, 
  ContactForm, 
  FormSubmissionResult,
  template,
  styles 
};