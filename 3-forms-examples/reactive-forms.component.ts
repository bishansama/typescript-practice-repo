// Reactive Forms Component - Angular Interview Example
// Demonstrates: FormBuilder, FormGroup, FormControl, Validators, dynamic forms

interface UserRegistration {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  preferences: {
    newsletter: boolean;
    notifications: boolean;
    theme: 'light' | 'dark';
  };
  skills: string[];
}

interface FormValidationErrors {
  [key: string]: string[];
}

// Simulating Angular's reactive forms classes
class FormControl {
  value: any;
  errors: any = null;
  touched: boolean = false;
  dirty: boolean = false;
  valid: boolean = true;
  invalid: boolean = false;
  validators: any[] = [];

  constructor(initialValue: any = '', validators: any[] = []) {
    this.value = initialValue;
    this.validators = validators;
    this.validate();
  }

  setValue(value: any): void {
    this.value = value;
    this.dirty = true;
    this.validate();
  }

  markAsTouched(): void {
    this.touched = true;
  }

  validate(): void {
    this.errors = null;
    for (const validator of this.validators) {
      const error = validator(this);
      if (error) {
        this.errors = { ...this.errors, ...error };
      }
    }
    this.valid = !this.errors;
    this.invalid = !this.valid;
  }

  hasError(errorType: string): boolean {
    return this.errors && this.errors[errorType];
  }

  getError(errorType: string): any {
    return this.errors ? this.errors[errorType] : null;
  }
}

class FormGroup {
  controls: { [key: string]: FormControl | FormGroup } = {};
  value: any = {};
  errors: any = null;
  valid: boolean = true;
  invalid: boolean = false;
  touched: boolean = false;
  dirty: boolean = false;

  constructor(controls: { [key: string]: FormControl | FormGroup }) {
    this.controls = controls;
    this.updateValueAndValidity();
  }

  get(controlName: string): FormControl | FormGroup | null {
    return this.controls[controlName] || null;
  }

  addControl(name: string, control: FormControl | FormGroup): void {
    this.controls[name] = control;
    this.updateValueAndValidity();
  }

  removeControl(name: string): void {
    delete this.controls[name];
    this.updateValueAndValidity();
  }

  setValue(value: any): void {
    Object.keys(value).forEach(key => {
      if (this.controls[key]) {
        if (this.controls[key] instanceof FormControl) {
          (this.controls[key] as FormControl).setValue(value[key]);
        } else {
          (this.controls[key] as FormGroup).setValue(value[key]);
        }
      }
    });
    this.updateValueAndValidity();
  }

  patchValue(value: any): void {
    Object.keys(value).forEach(key => {
      if (this.controls[key]) {
        if (this.controls[key] instanceof FormControl) {
          (this.controls[key] as FormControl).setValue(value[key]);
        } else {
          (this.controls[key] as FormGroup).patchValue(value[key]);
        }
      }
    });
    this.updateValueAndValidity();
  }

  reset(): void {
    Object.keys(this.controls).forEach(key => {
      if (this.controls[key] instanceof FormControl) {
        const control = this.controls[key] as FormControl;
        control.setValue('');
        control.touched = false;
        control.dirty = false;
      } else {
        (this.controls[key] as FormGroup).reset();
      }
    });
    this.updateValueAndValidity();
  }

  markAllAsTouched(): void {
    Object.keys(this.controls).forEach(key => {
      if (this.controls[key] instanceof FormControl) {
        (this.controls[key] as FormControl).markAsTouched();
      } else {
        (this.controls[key] as FormGroup).markAllAsTouched();
      }
    });
    this.touched = true;
  }

  private updateValueAndValidity(): void {
    this.value = {};
    this.valid = true;
    this.touched = false;
    this.dirty = false;

    Object.keys(this.controls).forEach(key => {
      const control = this.controls[key];
      if (control instanceof FormControl) {
        this.value[key] = control.value;
        if (control.invalid) this.valid = false;
        if (control.touched) this.touched = true;
        if (control.dirty) this.dirty = true;
      } else {
        this.value[key] = control.value;
        if (control.invalid) this.valid = false;
        if (control.touched) this.touched = true;
        if (control.dirty) this.dirty = true;
      }
    });
    this.invalid = !this.valid;
  }
}

// Custom Validators
class Validators {
  static required(control: FormControl): any {
    if (!control.value || control.value.toString().trim() === '') {
      return { required: true };
    }
    return null;
  }

  static email(control: FormControl): any {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (control.value && !emailRegex.test(control.value)) {
      return { email: true };
    }
    return null;
  }

  static minLength(length: number) {
    return (control: FormControl): any => {
      if (control.value && control.value.length < length) {
        return { minlength: { requiredLength: length, actualLength: control.value.length } };
      }
      return null;
    };
  }

  static maxLength(length: number) {
    return (control: FormControl): any => {
      if (control.value && control.value.length > length) {
        return { maxlength: { requiredLength: length, actualLength: control.value.length } };
      }
      return null;
    };
  }

  static pattern(pattern: RegExp) {
    return (control: FormControl): any => {
      if (control.value && !pattern.test(control.value)) {
        return { pattern: { requiredPattern: pattern.source, actualValue: control.value } };
      }
      return null;
    };
  }

  static min(min: number) {
    return (control: FormControl): any => {
      const value = parseFloat(control.value);
      if (!isNaN(value) && value < min) {
        return { min: { min, actual: value } };
      }
      return null;
    };
  }

  static max(max: number) {
    return (control: FormControl): any => {
      const value = parseFloat(control.value);
      if (!isNaN(value) && value > max) {
        return { max: { max, actual: value } };
      }
      return null;
    };
  }
}

// Custom async validator simulation
class AsyncValidators {
  static emailExists(existingEmails: string[]) {
    return (control: FormControl): Promise<any> => {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (existingEmails.includes(control.value)) {
            resolve({ emailExists: true });
          } else {
            resolve(null);
          }
        }, 1000); // Simulate API call delay
      });
    };
  }
}

// FormBuilder simulation
class FormBuilder {
  group(controlsConfig: any): FormGroup {
    const controls: { [key: string]: FormControl | FormGroup } = {};
    
    Object.keys(controlsConfig).forEach(key => {
      const config = controlsConfig[key];
      if (Array.isArray(config)) {
        // [value, validators, asyncValidators]
        controls[key] = new FormControl(config[0] || '', config[1] || []);
      } else if (config instanceof FormControl || config instanceof FormGroup) {
        controls[key] = config;
      } else if (typeof config === 'object' && config !== null) {
        // Nested form group
        controls[key] = this.group(config);
      } else {
        // Simple value
        controls[key] = new FormControl(config || '');
      }
    });

    return new FormGroup(controls);
  }

  control(value: any = '', validators: any[] = []): FormControl {
    return new FormControl(value, validators);
  }

  array(controls: FormControl[]): FormControl[] {
    return controls; // Simplified FormArray simulation
  }
}

// Main Reactive Forms Component
class ReactiveFormsComponent {
  userForm!: FormGroup;
  skillsArray: FormControl[] = [];
  existingEmails: string[] = ['john@example.com', 'jane@example.com'];
  
  // Form submission state
  isSubmitting: boolean = false;
  submitAttempted: boolean = false;
  
  // Dynamic form state
  showAddressSection: boolean = true;
  countries: string[] = ['USA', 'Canada', 'UK', 'Germany', 'France'];
  themes: Array<{value: string, label: string}> = [
    { value: 'light', label: 'Light Theme' },
    { value: 'dark', label: 'Dark Theme' }
  ];

  constructor(private fb: FormBuilder) {
    this.createForm();
    this.setupFormSubscriptions();
  }

  ngOnInit(): void {
    console.log('ReactiveFormsComponent initialized');
    this.loadUserData();
  }

  // Form creation
  private createForm(): void {
    this.userForm = this.fb.group({
      personalInfo: this.fb.group({
        firstName: ['', [Validators.required, Validators.minLength(2)]],
        lastName: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
        dateOfBirth: ['', [Validators.required]]
      }),
      address: this.fb.group({
        street: ['', [Validators.required]],
        city: ['', [Validators.required]],
        state: ['', [Validators.required]],
        zipCode: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
        country: ['USA', [Validators.required]]
      }),
      preferences: this.fb.group({
        newsletter: [false],
        notifications: [true],
        theme: ['light', [Validators.required]]
      })
    });

    // Initialize skills array
    this.addSkill();
  }

  // Form subscriptions for reactive behavior
  private setupFormSubscriptions(): void {
    // Watch for email changes to trigger async validation
    const personalInfoGroup = this.userForm.get('personalInfo') as FormGroup;
    const emailControl = personalInfoGroup?.get('email') as FormControl;
    if (emailControl) {
      // Simulate subscription to value changes
      console.log('Email control subscription set up');
    }

    // Watch for country changes to update state options
    const addressGroup = this.userForm.get('address') as FormGroup;
    const countryControl = addressGroup?.get('country') as FormControl;
    if (countryControl) {
      console.log('Country control subscription set up');
    }
  }

  // Dynamic form controls - Skills array
  addSkill(): void {
    const skillControl = this.fb.control('', [Validators.required, Validators.minLength(2)]);
    this.skillsArray.push(skillControl);
  }

  removeSkill(index: number): void {
    if (this.skillsArray.length > 1) {
      this.skillsArray.splice(index, 1);
    }
  }

  getSkillControl(index: number): FormControl {
    return this.skillsArray[index];
  }

  // Form validation helpers
  isFieldInvalid(fieldPath: string): boolean {
    const field = this.getField(fieldPath);
    return field ? field.invalid && (field.dirty || field.touched || this.submitAttempted) : false;
  }

  getFieldError(fieldPath: string): string {
    const field = this.getField(fieldPath);
    if (!field || !field.errors) return '';

    const errors = field.errors;
    if (errors['required']) return 'This field is required';
    if (errors['email']) return 'Please enter a valid email address';
    if (errors['minlength']) return `Minimum length is ${errors['minlength'].requiredLength}`;
    if (errors['maxlength']) return `Maximum length is ${errors['maxlength'].requiredLength}`;
    if (errors['pattern']) return 'Please enter a valid format';
    if (errors['emailExists']) return 'This email is already registered';

    return 'Invalid input';
  }

  private getField(fieldPath: string): FormControl | null {
    const pathArray = fieldPath.split('.');
    let current: any = this.userForm;
    
    for (const path of pathArray) {
      current = current.get(path);
      if (!current) return null;
    }
    
    return current instanceof FormControl ? current : null;
  }

  // Form submission
  async onSubmit(): Promise<void> {
    this.submitAttempted = true;
    
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      console.log('Form is invalid');
      this.logFormErrors();
      return;
    }

    this.isSubmitting = true;
    
    try {
      // Simulate API call
      await this.delay(2000);
      
      const formData = this.getFormData();
      console.log('Form submitted successfully:', formData);
      
      // Reset form after successful submission
      this.resetForm();
      
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      this.isSubmitting = false;
    }
  }

  // Form data processing
  getFormData(): UserRegistration {
    const formValue = this.userForm.value;
    const skills = this.skillsArray.map(control => control.value).filter(skill => skill.trim());
    
    return {
      ...formValue,
      skills
    };
  }

  // Form reset
  resetForm(): void {
    this.userForm.reset();
    this.skillsArray = [];
    this.addSkill();
    this.submitAttempted = false;
    console.log('Form reset');
  }

  // Load sample data
  private loadUserData(): void {
    const sampleData = {
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '1234567890',
        dateOfBirth: '1990-01-01'
      },
      address: {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
        country: 'USA'
      },
      preferences: {
        newsletter: true,
        notifications: false,
        theme: 'dark'
      }
    };

    // Uncomment to pre-populate form
    // this.userForm.patchValue(sampleData);
  }

  // Utility methods
  private logFormErrors(): void {
    const errors: FormValidationErrors = {};
    this.collectFormErrors(this.userForm, errors, '');
    console.log('Form validation errors:', errors);
  }

  private collectFormErrors(form: FormGroup, errors: FormValidationErrors, prefix: string): void {
    Object.keys(form.controls).forEach(key => {
      const control = form.controls[key];
      const fieldName = prefix ? `${prefix}.${key}` : key;
      
      if (control instanceof FormGroup) {
        this.collectFormErrors(control, errors, fieldName);
      } else if (control instanceof FormControl && control.errors) {
        errors[fieldName] = Object.keys(control.errors);
      }
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Template helper methods
  get personalInfoGroup(): FormGroup {
    return this.userForm.get('personalInfo') as FormGroup;
  }

  get addressGroup(): FormGroup {
    return this.userForm.get('address') as FormGroup;
  }

  get preferencesGroup(): FormGroup {
    return this.userForm.get('preferences') as FormGroup;
  }
}

// Template simulation
const template = `
<div class="reactive-form-container">
  <h2>User Registration Form (Reactive)</h2>
  
  <form [formGroup]="userForm" (ngSubmit)="onSubmit()" novalidate>
    
    <!-- Personal Information Section -->
    <fieldset formGroupName="personalInfo">
      <legend>Personal Information</legend>
      
      <div class="form-row">
        <div class="form-group">
          <label for="firstName">First Name *</label>
          <input 
            id="firstName"
            type="text" 
            formControlName="firstName"
            [class.error]="isFieldInvalid('personalInfo.firstName')"
            placeholder="Enter first name">
          <div class="error-message" *ngIf="isFieldInvalid('personalInfo.firstName')">
            {{ getFieldError('personalInfo.firstName') }}
          </div>
        </div>
        
        <div class="form-group">
          <label for="lastName">Last Name *</label>
          <input 
            id="lastName"
            type="text" 
            formControlName="lastName"
            [class.error]="isFieldInvalid('personalInfo.lastName')"
            placeholder="Enter last name">
          <div class="error-message" *ngIf="isFieldInvalid('personalInfo.lastName')">
            {{ getFieldError('personalInfo.lastName') }}
          </div>
        </div>
      </div>
      
      <div class="form-group">
        <label for="email">Email *</label>
        <input 
          id="email"
          type="email" 
          formControlName="email"
          [class.error]="isFieldInvalid('personalInfo.email')"
          placeholder="Enter email address">
        <div class="error-message" *ngIf="isFieldInvalid('personalInfo.email')">
          {{ getFieldError('personalInfo.email') }}
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="phone">Phone *</label>
          <input 
            id="phone"
            type="tel" 
            formControlName="phone"
            [class.error]="isFieldInvalid('personalInfo.phone')"
            placeholder="1234567890">
          <div class="error-message" *ngIf="isFieldInvalid('personalInfo.phone')">
            {{ getFieldError('personalInfo.phone') }}
          </div>
        </div>
        
        <div class="form-group">
          <label for="dateOfBirth">Date of Birth *</label>
          <input 
            id="dateOfBirth"
            type="date" 
            formControlName="dateOfBirth"
            [class.error]="isFieldInvalid('personalInfo.dateOfBirth')">
          <div class="error-message" *ngIf="isFieldInvalid('personalInfo.dateOfBirth')">
            {{ getFieldError('personalInfo.dateOfBirth') }}
          </div>
        </div>
      </div>
    </fieldset>
    
    <!-- Address Section -->
    <fieldset formGroupName="address" *ngIf="showAddressSection">
      <legend>Address Information</legend>
      
      <div class="form-group">
        <label for="street">Street Address *</label>
        <input 
          id="street"
          type="text" 
          formControlName="street"
          [class.error]="isFieldInvalid('address.street')"
          placeholder="Enter street address">
        <div class="error-message" *ngIf="isFieldInvalid('address.street')">
          {{ getFieldError('address.street') }}
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="city">City *</label>
          <input 
            id="city"
            type="text" 
            formControlName="city"
            [class.error]="isFieldInvalid('address.city')"
            placeholder="Enter city">
          <div class="error-message" *ngIf="isFieldInvalid('address.city')">
            {{ getFieldError('address.city') }}
          </div>
        </div>
        
        <div class="form-group">
          <label for="state">State *</label>
          <input 
            id="state"
            type="text" 
            formControlName="state"
            [class.error]="isFieldInvalid('address.state')"
            placeholder="Enter state">
          <div class="error-message" *ngIf="isFieldInvalid('address.state')">
            {{ getFieldError('address.state') }}
          </div>
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="zipCode">ZIP Code *</label>
          <input 
            id="zipCode"
            type="text" 
            formControlName="zipCode"
            [class.error]="isFieldInvalid('address.zipCode')"
            placeholder="12345">
          <div class="error-message" *ngIf="isFieldInvalid('address.zipCode')">
            {{ getFieldError('address.zipCode') }}
          </div>
        </div>
        
        <div class="form-group">
          <label for="country">Country *</label>
          <select 
            id="country"
            formControlName="country"
            [class.error]="isFieldInvalid('address.country')">
            <option *ngFor="let country of countries" [value]="country">
              {{ country }}
            </option>
          </select>
          <div class="error-message" *ngIf="isFieldInvalid('address.country')">
            {{ getFieldError('address.country') }}
          </div>
        </div>
      </div>
    </fieldset>
    
    <!-- Skills Section (Dynamic Form Array) -->
    <fieldset>
      <legend>Skills</legend>
      <div *ngFor="let skill of skillsArray; let i = index" class="skill-item">
        <div class="form-group">
          <label [for]="'skill-' + i">Skill {{ i + 1 }} *</label>
          <input 
            [id]="'skill-' + i"
            type="text" 
            [formControl]="getSkillControl(i)"
            [class.error]="getSkillControl(i).invalid && (getSkillControl(i).dirty || getSkillControl(i).touched || submitAttempted)"
            placeholder="Enter skill">
          <button 
            type="button" 
            (click)="removeSkill(i)"
            [disabled]="skillsArray.length <= 1"
            class="remove-skill-btn">
            Remove
          </button>
        </div>
        <div class="error-message" 
             *ngIf="getSkillControl(i).invalid && (getSkillControl(i).dirty || getSkillControl(i).touched || submitAttempted)">
          Skill is required (minimum 2 characters)
        </div>
      </div>
      <button type="button" (click)="addSkill()" class="add-skill-btn">
        Add Skill
      </button>
    </fieldset>
    
    <!-- Preferences Section -->
    <fieldset formGroupName="preferences">
      <legend>Preferences</legend>
      
      <div class="form-group checkbox-group">
        <label>
          <input type="checkbox" formControlName="newsletter">
          Subscribe to newsletter
        </label>
      </div>
      
      <div class="form-group checkbox-group">
        <label>
          <input type="checkbox" formControlName="notifications">
          Enable notifications
        </label>
      </div>
      
      <div class="form-group">
        <label>Theme Preference</label>
        <div class="radio-group">
          <label *ngFor="let theme of themes">
            <input 
              type="radio" 
              formControlName="theme" 
              [value]="theme.value">
            {{ theme.label }}
          </label>
        </div>
      </div>
    </fieldset>
    
    <!-- Form Actions -->
    <div class="form-actions">
      <button 
        type="submit" 
        [disabled]="isSubmitting"
        class="submit-btn">
        <span *ngIf="isSubmitting">Submitting...</span>
        <span *ngIf="!isSubmitting">Submit Registration</span>
      </button>
      
      <button 
        type="button" 
        (click)="resetForm()"
        [disabled]="isSubmitting"
        class="reset-btn">
        Reset Form
      </button>
    </div>
    
    <!-- Form Debug Info -->
    <div class="form-debug" *ngIf="!userForm.valid">
      <h4>Form Status:</h4>
      <p>Valid: {{ userForm.valid }}</p>
      <p>Touched: {{ userForm.touched }}</p>
      <p>Dirty: {{ userForm.dirty }}</p>
    </div>
  </form>
</div>
`;

export { 
  ReactiveFormsComponent, 
  FormBuilder, 
  FormGroup, 
  FormControl, 
  Validators,
  UserRegistration,
  template 
};