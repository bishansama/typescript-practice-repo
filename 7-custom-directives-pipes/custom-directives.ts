// Custom Directives - Angular Interview Examples
// Demonstrates: Attribute directives, structural directives, host binding, renderer usage

// Simulated Angular core types and decorators
interface ElementRef {
  nativeElement: HTMLElement;
}

interface Renderer2 {
  addClass(el: HTMLElement, name: string): void;
  removeClass(el: HTMLElement, name: string): void;
  setStyle(el: HTMLElement, style: string, value: any, flags?: any): void;
  removeStyle(el: HTMLElement, style: string, flags?: any): void;
  setAttribute(el: HTMLElement, name: string, value: string, namespace?: string): void;
  removeAttribute(el: HTMLElement, name: string, namespace?: string): void;
  listen(target: any, eventName: string, callback: (event: any) => boolean | void): () => void;
  createElement(name: string, namespace?: string): any;
  createText(value: string): any;
  appendChild(parent: any, newChild: any): void;
  insertBefore(parent: any, newChild: any, refChild: any): void;
  removeChild(parent: any, oldChild: any): void;
}

interface TemplateRef<T> {
  createEmbeddedView(context?: T): any;
}

interface ViewContainerRef {
  createEmbeddedView(templateRef: TemplateRef<any>, context?: any, index?: number): any;
  clear(): void;
  length: number;
}

// Mock implementations
class MockElementRef implements ElementRef {
  nativeElement: HTMLElement;
  
  constructor(element: HTMLElement = document.createElement('div')) {
    this.nativeElement = element;
  }
}

class MockRenderer2 implements Renderer2 {
  addClass(el: HTMLElement, name: string): void {
    console.log(`Adding class '${name}' to element`);
    el.classList.add(name);
  }

  removeClass(el: HTMLElement, name: string): void {
    console.log(`Removing class '${name}' from element`);
    el.classList.remove(name);
  }

  setStyle(el: HTMLElement, style: string, value: any): void {
    console.log(`Setting style '${style}' to '${value}' on element`);
    (el.style as any)[style] = value;
  }

  removeStyle(el: HTMLElement, style: string): void {
    console.log(`Removing style '${style}' from element`);
    (el.style as any)[style] = '';
  }

  setAttribute(el: HTMLElement, name: string, value: string): void {
    console.log(`Setting attribute '${name}' to '${value}' on element`);
    el.setAttribute(name, value);
  }

  removeAttribute(el: HTMLElement, name: string): void {
    console.log(`Removing attribute '${name}' from element`);
    el.removeAttribute(name);
  }

  listen(target: any, eventName: string, callback: (event: any) => boolean | void): () => void {
    console.log(`Adding event listener for '${eventName}'`);
    target.addEventListener(eventName, callback);
    return () => {
      console.log(`Removing event listener for '${eventName}'`);
      target.removeEventListener(eventName, callback);
    };
  }

  createElement(name: string): HTMLElement {
    console.log(`Creating element '${name}'`);
    return document.createElement(name);
  }

  createText(value: string): Text {
    console.log(`Creating text node with value '${value}'`);
    return document.createTextNode(value);
  }

  appendChild(parent: any, newChild: any): void {
    console.log('Appending child to parent');
    parent.appendChild(newChild);
  }

  insertBefore(parent: any, newChild: any, refChild: any): void {
    console.log('Inserting child before reference child');
    parent.insertBefore(newChild, refChild);
  }

  removeChild(parent: any, oldChild: any): void {
    console.log('Removing child from parent');
    parent.removeChild(oldChild);
  }
}

class MockTemplateRef<T> implements TemplateRef<T> {
  constructor(private template: string) {}

  createEmbeddedView(context?: T): any {
    console.log('Creating embedded view with context:', context);
    const div = document.createElement('div');
    div.innerHTML = this.template;
    return {
      rootNodes: [div],
      destroy: () => console.log('Destroying embedded view'),
      detectChanges: () => console.log('Detecting changes in embedded view')
    };
  }
}

class MockViewContainerRef implements ViewContainerRef {
  private views: any[] = [];
  length = 0;

  createEmbeddedView(templateRef: TemplateRef<any>, context?: any, index?: number): any {
    console.log('Creating embedded view in container');
    const view = templateRef.createEmbeddedView(context);
    
    if (index !== undefined) {
      this.views.splice(index, 0, view);
    } else {
      this.views.push(view);
    }
    
    this.length = this.views.length;
    return view;
  }

  clear(): void {
    console.log('Clearing all views from container');
    this.views.forEach(view => view.destroy());
    this.views = [];
    this.length = 0;
  }
}

// 1. Highlight Directive - Attribute Directive Example
class HighlightDirective {
  private defaultColor = 'yellow';
  private currentColor = '';

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    console.log('HighlightDirective initialized');
  }

  // Input properties
  set appHighlight(color: string) {
    this.currentColor = color || this.defaultColor;
    this.highlight(this.currentColor);
  }

  set highlightColor(color: string) {
    this.currentColor = color || this.defaultColor;
  }

  // Host listeners
  onMouseEnter(): void {
    console.log('Mouse entered - highlighting element');
    this.highlight(this.currentColor || this.defaultColor);
  }

  onMouseLeave(): void {
    console.log('Mouse left - removing highlight');
    this.highlight('');
  }

  onClick(): void {
    console.log('Element clicked - toggling highlight');
    const isHighlighted = this.el.nativeElement.style.backgroundColor;
    this.highlight(isHighlighted ? '' : this.currentColor || this.defaultColor);
  }

  private highlight(color: string): void {
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', color);
    
    if (color) {
      this.renderer.addClass(this.el.nativeElement, 'highlighted');
    } else {
      this.renderer.removeClass(this.el.nativeElement, 'highlighted');
    }
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== HighlightDirective Demonstration ===');
    
    const element = document.createElement('p');
    element.textContent = 'Hover over me to see highlighting!';
    
    const elementRef = new MockElementRef(element);
    const renderer = new MockRenderer2();
    
    const directive = new HighlightDirective(elementRef, renderer);
    
    // Simulate setting color
    directive.appHighlight = 'lightblue';
    
    // Simulate mouse events
    directive.onMouseEnter();
    setTimeout(() => directive.onMouseLeave(), 1000);
    setTimeout(() => directive.onClick(), 2000);
  }
}

// 2. Tooltip Directive - Advanced Attribute Directive
class TooltipDirective {
  private tooltipElement: HTMLElement | null = null;
  private showTimeout: any;
  private hideTimeout: any;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    console.log('TooltipDirective initialized');
  }

  // Input properties
  set appTooltip(text: string) {
    this.tooltipText = text;
  }

  set tooltipPosition(position: 'top' | 'bottom' | 'left' | 'right') {
    this.position = position;
  }

  set tooltipDelay(delay: number) {
    this.delay = delay;
  }

  private tooltipText = '';
  private position: 'top' | 'bottom' | 'left' | 'right' = 'top';
  private delay = 500;

  // Host listeners
  onMouseEnter(): void {
    console.log('Mouse entered - showing tooltip');
    this.showTimeout = setTimeout(() => {
      this.showTooltip();
    }, this.delay);
  }

  onMouseLeave(): void {
    console.log('Mouse left - hiding tooltip');
    clearTimeout(this.showTimeout);
    this.hideTimeout = setTimeout(() => {
      this.hideTooltip();
    }, 100);
  }

  onFocus(): void {
    console.log('Element focused - showing tooltip');
    this.showTooltip();
  }

  onBlur(): void {
    console.log('Element blurred - hiding tooltip');
    this.hideTooltip();
  }

  private showTooltip(): void {
    if (this.tooltipElement || !this.tooltipText) return;

    // Create tooltip element
    this.tooltipElement = this.renderer.createElement('div');
    const text = this.renderer.createText(this.tooltipText);
    
    if (this.tooltipElement) {
      this.renderer.appendChild(this.tooltipElement, text);
      this.renderer.addClass(this.tooltipElement, 'tooltip');
      this.renderer.addClass(this.tooltipElement, `tooltip-${this.position}`);
      
      // Style tooltip
      this.renderer.setStyle(this.tooltipElement, 'position', 'absolute');
      this.renderer.setStyle(this.tooltipElement, 'background', '#333');
      this.renderer.setStyle(this.tooltipElement, 'color', 'white');
      this.renderer.setStyle(this.tooltipElement, 'padding', '8px 12px');
      this.renderer.setStyle(this.tooltipElement, 'borderRadius', '4px');
      this.renderer.setStyle(this.tooltipElement, 'fontSize', '12px');
      this.renderer.setStyle(this.tooltipElement, 'zIndex', '1000');
      this.renderer.setStyle(this.tooltipElement, 'whiteSpace', 'nowrap');
      
      // Position tooltip
      this.positionTooltip();
      
      // Add to DOM
      this.renderer.appendChild(document.body, this.tooltipElement);
      
      // Animate in
      this.renderer.setStyle(this.tooltipElement, 'opacity', '0');
      this.renderer.setStyle(this.tooltipElement, 'transition', 'opacity 0.2s');
      
      setTimeout(() => {
        if (this.tooltipElement) {
          this.renderer.setStyle(this.tooltipElement, 'opacity', '1');
        }
      }, 10);
    }
  }

  private hideTooltip(): void {
    if (!this.tooltipElement) return;

    this.renderer.setStyle(this.tooltipElement, 'opacity', '0');
    
    setTimeout(() => {
      if (this.tooltipElement) {
        this.renderer.removeChild(document.body, this.tooltipElement);
        this.tooltipElement = null as HTMLElement | null;
      }
    }, 200);
  }

  private positionTooltip(): void {
    if (!this.tooltipElement) return;

    const hostRect = this.el.nativeElement.getBoundingClientRect();
    const tooltipRect = this.tooltipElement.getBoundingClientRect();
    
    let top = 0;
    let left = 0;

    switch (this.position) {
      case 'top':
        top = hostRect.top - tooltipRect.height - 8;
        left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
        break;
      case 'bottom':
        top = hostRect.bottom + 8;
        left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
        break;
      case 'left':
        top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.left - tooltipRect.width - 8;
        break;
      case 'right':
        top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.right + 8;
        break;
    }

    this.renderer.setStyle(this.tooltipElement, 'top', `${top + window.scrollY}px`);
    this.renderer.setStyle(this.tooltipElement, 'left', `${left + window.scrollX}px`);
  }

  // Cleanup
  ngOnDestroy(): void {
    console.log('TooltipDirective destroyed');
    clearTimeout(this.showTimeout);
    clearTimeout(this.hideTimeout);
    this.hideTooltip();
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== TooltipDirective Demonstration ===');
    
    const button = document.createElement('button');
    button.textContent = 'Hover for tooltip';
    
    const elementRef = new MockElementRef(button);
    const renderer = new MockRenderer2();
    
    const directive = new TooltipDirective(elementRef, renderer);
    directive.appTooltip = 'This is a helpful tooltip!';
    directive.tooltipPosition = 'top';
    directive.tooltipDelay = 300;
    
    // Simulate mouse events
    directive.onMouseEnter();
    setTimeout(() => directive.onMouseLeave(), 2000);
  }
}

// 3. Unless Directive - Structural Directive Example
class UnlessDirective {
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {
    console.log('UnlessDirective initialized');
  }

  set appUnless(condition: boolean) {
    console.log('UnlessDirective condition changed:', condition);
    
    if (!condition && !this.hasView) {
      // Show template when condition is false
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
      console.log('Template shown (condition is false)');
    } else if (condition && this.hasView) {
      // Hide template when condition is true
      this.viewContainer.clear();
      this.hasView = false;
      console.log('Template hidden (condition is true)');
    }
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== UnlessDirective Demonstration ===');
    
    const template = new MockTemplateRef('<p>This content is shown when condition is false</p>');
    const viewContainer = new MockViewContainerRef();
    
    const directive = new UnlessDirective(template, viewContainer);
    
    // Test different conditions
    console.log('Setting condition to false (should show content):');
    directive.appUnless = false;
    
    setTimeout(() => {
      console.log('Setting condition to true (should hide content):');
      directive.appUnless = true;
    }, 1000);
    
    setTimeout(() => {
      console.log('Setting condition to false again (should show content):');
      directive.appUnless = false;
    }, 2000);
  }
}

// 4. Repeat Directive - Advanced Structural Directive
class RepeatDirective {
  private currentItems: any[] = [];

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {
    console.log('RepeatDirective initialized');
  }

  set appRepeat(count: number) {
    console.log('RepeatDirective count changed:', count);
    
    // Clear existing views
    this.viewContainer.clear();
    this.currentItems = [];
    
    // Create new views
    for (let i = 0; i < count; i++) {
      const context = {
        $implicit: i,
        index: i,
        first: i === 0,
        last: i === count - 1,
        even: i % 2 === 0,
        odd: i % 2 === 1,
        count: count
      };
      
      this.viewContainer.createEmbeddedView(this.templateRef, context);
      this.currentItems.push(context);
    }
    
    console.log(`Created ${count} repeated views`);
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== RepeatDirective Demonstration ===');
    
    const template = new MockTemplateRef('<div>Item {{index}} ({{even ? "even" : "odd"}})</div>');
    const viewContainer = new MockViewContainerRef();
    
    const directive = new RepeatDirective(template, viewContainer);
    
    // Test different counts
    console.log('Repeating 3 times:');
    directive.appRepeat = 3;
    
    setTimeout(() => {
      console.log('Repeating 5 times:');
      directive.appRepeat = 5;
    }, 1000);
    
    setTimeout(() => {
      console.log('Repeating 0 times (clear):');
      directive.appRepeat = 0;
    }, 2000);
  }
}

// 5. Click Outside Directive - Event Handling
class ClickOutsideDirective {
  private clickListener?: () => void;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    console.log('ClickOutsideDirective initialized');
  }

  // Output event
  clickOutside = {
    emit: (event: Event) => {
      console.log('Click outside detected:', event);
      this.onClickOutside(event);
    }
  };

  private onClickOutside: (event: Event) => void = () => {};

  // Method to set callback
  setClickOutsideCallback(callback: (event: Event) => void): void {
    this.onClickOutside = callback;
  }

  ngOnInit(): void {
    console.log('Setting up click outside listener');
    
    this.clickListener = this.renderer.listen('document', 'click', (event: Event) => {
      const target = event.target as HTMLElement;
      const clickedInside = this.el.nativeElement.contains(target);
      
      if (!clickedInside) {
        this.clickOutside.emit(event);
      }
    });
  }

  ngOnDestroy(): void {
    console.log('Cleaning up click outside listener');
    if (this.clickListener) {
      this.clickListener();
    }
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== ClickOutsideDirective Demonstration ===');
    
    const element = document.createElement('div');
    element.textContent = 'Click outside this element';
    element.style.padding = '20px';
    element.style.border = '2px solid blue';
    element.style.margin = '20px';
    
    const elementRef = new MockElementRef(element);
    const renderer = new MockRenderer2();
    
    const directive = new ClickOutsideDirective(elementRef, renderer);
    directive.setClickOutsideCallback((event) => {
      console.log('Callback: Clicked outside the element!');
    });
    
    directive.ngOnInit();
    
    // Simulate clicks
    setTimeout(() => {
      console.log('Simulating click inside element...');
      const insideEvent = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(insideEvent, 'target', { value: element });
      // This would not trigger the outside click
    }, 1000);
    
    setTimeout(() => {
      console.log('Simulating click outside element...');
      const outsideEvent = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(outsideEvent, 'target', { value: document.body });
      directive.clickOutside.emit(outsideEvent);
    }, 2000);
  }
}

// 6. Auto Focus Directive - Simple Utility Directive
class AutoFocusDirective {
  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    console.log('AutoFocusDirective initialized');
  }

  set appAutoFocus(condition: boolean) {
    if (condition) {
      this.focus();
    }
  }

  ngAfterViewInit(): void {
    console.log('AutoFocusDirective: View initialized, focusing element');
    this.focus();
  }

  private focus(): void {
    // Use renderer for safe DOM manipulation
    setTimeout(() => {
      console.log('Focusing element');
      this.el.nativeElement.focus();
    }, 0);
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== AutoFocusDirective Demonstration ===');
    
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'This input will be auto-focused';
    
    const elementRef = new MockElementRef(input);
    const renderer = new MockRenderer2();
    
    const directive = new AutoFocusDirective(elementRef, renderer);
    directive.ngAfterViewInit();
    
    // Test conditional focus
    setTimeout(() => {
      console.log('Testing conditional focus (true):');
      directive.appAutoFocus = true;
    }, 1000);
    
    setTimeout(() => {
      console.log('Testing conditional focus (false):');
      directive.appAutoFocus = false;
    }, 2000);
  }
}

// 7. Lazy Load Directive - Performance Directive
class LazyLoadDirective {
  private observer?: IntersectionObserver;
  private loaded = false;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    console.log('LazyLoadDirective initialized');
  }

  set appLazyLoad(src: string) {
    this.imageSrc = src;
    this.setupLazyLoading();
  }

  private imageSrc = '';

  ngOnInit(): void {
    this.setupLazyLoading();
  }

  private setupLazyLoading(): void {
    if (this.loaded || !this.imageSrc) return;

    console.log('Setting up lazy loading for:', this.imageSrc);

    // Add placeholder
    this.renderer.setStyle(this.el.nativeElement, 'background', '#f0f0f0');
    this.renderer.setStyle(this.el.nativeElement, 'minHeight', '200px');
    this.renderer.setStyle(this.el.nativeElement, 'display', 'flex');
    this.renderer.setStyle(this.el.nativeElement, 'alignItems', 'center');
    this.renderer.setStyle(this.el.nativeElement, 'justifyContent', 'center');
    
    const placeholder = this.renderer.createText('Loading...');
    this.renderer.appendChild(this.el.nativeElement, placeholder);

    // Setup intersection observer
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.loaded) {
            this.loadImage();
            const target = entry.target as HTMLElement;
            if (this.observer && target) {
              this.observer.unobserve(target);
            }
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '50px'
      });

      const element = this.el.nativeElement as HTMLElement;
      if (element) {
        this.observer.observe(element);
      }
    } else {
      // Fallback for environments without IntersectionObserver
      setTimeout(() => this.loadImage(), 1000);
    }
  }

  private loadImage(): void {
    if (this.loaded) return;

    console.log('Loading image:', this.imageSrc);
    this.loaded = true;

    // Create and load image
    const img = this.renderer.createElement('img');
    this.renderer.setAttribute(img, 'src', this.imageSrc);
    this.renderer.setStyle(img, 'width', '100%');
    this.renderer.setStyle(img, 'height', 'auto');

    // Handle load success
    const loadHandler = () => {
      console.log('Image loaded successfully');
      this.renderer.setStyle(this.el.nativeElement, 'background', 'transparent');
      
      // Clear placeholder and add image
      while (this.el.nativeElement.firstChild) {
        const firstChild = this.el.nativeElement.firstChild;
        if (firstChild) {
          this.renderer.removeChild(this.el.nativeElement, firstChild);
        }
      }
      
      this.renderer.appendChild(this.el.nativeElement, img);
      
      // Add loaded class
      this.renderer.addClass(this.el.nativeElement, 'lazy-loaded');
    };

    // Handle load error
    const errorHandler = () => {
      console.log('Image failed to load');
      this.renderer.setStyle(this.el.nativeElement, 'background', '#ffebee');
      
      const errorText = this.renderer.createText('Failed to load image');
      while (this.el.nativeElement.firstChild) {
        this.renderer.removeChild(this.el.nativeElement, this.el.nativeElement.firstChild);
      }
      this.renderer.appendChild(this.el.nativeElement, errorText);
      
      this.renderer.addClass(this.el.nativeElement, 'lazy-error');
    };

    img.addEventListener('load', loadHandler);
    img.addEventListener('error', errorHandler);

    // Disconnect observer after loading
    if (this.observer) {
      this.observer.disconnect();
      this.observer = undefined;
    }
  }

  ngOnDestroy(): void {
    console.log('LazyLoadDirective destroyed');
    if (this.observer) {
      this.observer.disconnect();
      this.observer = undefined;
    }
  }

  // Demonstration method
  static demonstrate(): void {
    console.log('=== LazyLoadDirective Demonstration ===');
    
    const container = document.createElement('div');
    container.style.height = '200px';
    container.style.width = '300px';
    container.style.border = '1px solid #ccc';
    
    const elementRef = new MockElementRef(container);
    const renderer = new MockRenderer2();
    
    const directive = new LazyLoadDirective(elementRef, renderer);
    directive.appLazyLoad = 'https://via.placeholder.com/300x200';
    
    directive.ngOnInit();
    
    // Simulate intersection
    setTimeout(() => {
      console.log('Simulating element coming into view...');
      // In real implementation, this would be triggered by IntersectionObserver
    }, 1000);
  }
}

// Directive Usage Examples Component
class DirectiveExamplesComponent {
  // Component state
  showContent = true;
  repeatCount = 3;
  highlightColor = 'lightblue';
  tooltipText = 'This is a dynamic tooltip';
  autoFocusEnabled = true;
  lazyImageSrc = 'https://via.placeholder.com/400x300';

  // Methods for interaction
  toggleContent(): void {
    this.showContent = !this.showContent;
    console.log('Content visibility toggled:', this.showContent);
  }

  changeRepeatCount(count: number): void {
    this.repeatCount = count;
    console.log('Repeat count changed to:', count);
  }

  changeHighlightColor(color: string): void {
    this.highlightColor = color;
    console.log('Highlight color changed to:', color);
  }

  onClickOutside(event: Event): void {
    console.log('Clicked outside the dropdown!', event);
    this.showContent = false;
  }

  onImageLoad(): void {
    console.log('Lazy loaded image has finished loading');
  }

  // Demonstration runner
  runAllDirectiveDemos(): void {
    console.log('Running all directive demonstrations...');
    
    HighlightDirective.demonstrate();
    setTimeout(() => TooltipDirective.demonstrate(), 1000);
    setTimeout(() => UnlessDirective.demonstrate(), 2000);
    setTimeout(() => RepeatDirective.demonstrate(), 3000);
    setTimeout(() => ClickOutsideDirective.demonstrate(), 4000);
    setTimeout(() => AutoFocusDirective.demonstrate(), 5000);
    setTimeout(() => LazyLoadDirective.demonstrate(), 6000);
    
    console.log('All directive demos initiated. Check console for outputs.');
  }

  constructor() {
    console.log('DirectiveExamplesComponent initialized');
  }
}

// Template simulation
const directiveTemplate = `
<div class="directive-examples">
  <h1>Custom Directives - Angular Interview Examples</h1>

  <!-- Highlight Directive Example -->
  <section class="directive-section">
    <h2>1. Highlight Directive (Attribute Directive)</h2>
    <div class="example">
      <p appHighlight="{{highlightColor}}" 
         class="highlight-demo">
        Hover over this text to see highlighting in action!
      </p>
      
      <div class="controls">
        <label>Highlight Color:</label>
        <select (change)="changeHighlightColor($event.target.value)">
          <option value="lightblue">Light Blue</option>
          <option value="lightgreen">Light Green</option>
          <option value="lightyellow">Light Yellow</option>
          <option value="lightpink">Light Pink</option>
        </select>
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;p appHighlight="lightblue"&gt;Highlighted text&lt;/p&gt;</code></pre>
    </div>
  </section>

  <!-- Tooltip Directive Example -->
  <section class="directive-section">
    <h2>2. Tooltip Directive (Advanced Attribute Directive)</h2>
    <div class="example">
      <button appTooltip="{{tooltipText}}" 
              tooltipPosition="top" 
              tooltipDelay="300"
              class="tooltip-demo">
        Hover for Tooltip
      </button>
      
      <button appTooltip="I'm on the right!" 
              tooltipPosition="right"
              class="tooltip-demo">
        Right Tooltip
      </button>
      
      <input appTooltip="Enter your name here" 
             tooltipPosition="bottom"
             placeholder="Name"
             class="tooltip-input">
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;button appTooltip="Help text" tooltipPosition="top"&gt;Button&lt;/button&gt;</code></pre>
    </div>
  </section>

  <!-- Unless Directive Example -->
  <section class="directive-section">
    <h2>3. Unless Directive (Structural Directive)</h2>
    <div class="example">
      <button (click)="toggleContent()" class="toggle-btn">
        {{showContent ? 'Hide' : 'Show'}} Content
      </button>
      
      <div *appUnless="showContent" class="unless-content">
        <p>This content is shown when 'showContent' is false!</p>
        <p>Unless directive works opposite to *ngIf</p>
      </div>
      
      <div *ngIf="showContent" class="normal-content">
        <p>This is normal content shown when 'showContent' is true</p>
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;div *appUnless="condition"&gt;Content shown when condition is false&lt;/div&gt;</code></pre>
    </div>
  </section>

  <!-- Repeat Directive Example -->
  <section class="directive-section">
    <h2>4. Repeat Directive (Advanced Structural Directive)</h2>
    <div class="example">
      <div class="controls">
        <label>Repeat Count:</label>
        <input type="number" 
               [value]="repeatCount" 
               (input)="changeRepeatCount($event.target.value)"
               min="0" max="10">
      </div>
      
      <div class="repeat-container">
        <div *appRepeat="repeatCount; let i = index; let isFirst = first; let isLast = last; let isEven = even"
             class="repeat-item"
             [class.first]="isFirst"
             [class.last]="isLast"
             [class.even]="isEven">
          Item {{i + 1}} 
          <span *ngIf="isFirst">(First)</span>
          <span *ngIf="isLast">(Last)</span>
          <span *ngIf="isEven">(Even)</span>
        </div>
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;div *appRepeat="5; let i = index"&gt;Item {{i}}&lt;/div&gt;</code></pre>
    </div>
  </section>

  <!-- Click Outside Directive Example -->
  <section class="directive-section">
    <h2>5. Click Outside Directive (Event Handling)</h2>
    <div class="example">
      <div class="dropdown-container">
        <button (click)="showContent = !showContent" class="dropdown-trigger">
          Toggle Dropdown
        </button>
        
        <div *ngIf="showContent" 
             appClickOutside 
             (clickOutside)="onClickOutside($event)"
             class="dropdown-content">
          <p>This dropdown closes when you click outside!</p>
          <ul>
            <li>Option 1</li>
            <li>Option 2</li>
            <li>Option 3</li>
          </ul>
        </div>
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;div appClickOutside (clickOutside)="closeDropdown()"&gt;Content&lt;/div&gt;</code></pre>
    </div>
  </section>

  <!-- Auto Focus Directive Example -->
  <section class="directive-section">
    <h2>6. Auto Focus Directive (Utility Directive)</h2>
    <div class="example">
      <div class="form-group">
        <label>Auto-focused input:</label>
        <input appAutoFocus 
               type="text" 
               placeholder="This input is auto-focused"
               class="auto-focus-input">
      </div>
      
      <div class="form-group">
        <label>Conditional auto-focus:</label>
        <input [appAutoFocus]="autoFocusEnabled" 
               type="text" 
               placeholder="Focus depends on condition">
        <label>
          <input type="checkbox" 
                 [(ngModel)]="autoFocusEnabled"> 
          Enable auto-focus
        </label>
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;input appAutoFocus type="text"&gt;
&lt;input [appAutoFocus]="condition" type="text"&gt;</code></pre>
    </div>
  </section>

  <!-- Lazy Load Directive Example -->
  <section class="directive-section">
    <h2>7. Lazy Load Directive (Performance Directive)</h2>
    <div class="example">
      <p>Scroll down to see lazy-loaded images:</p>
      
      <div style="height: 300px; background: #f0f0f0; margin: 20px 0; display: flex; align-items: center; justify-content: center;">
        <span>Scroll down to see lazy loading in action...</span>
      </div>
      
      <div appLazyLoad="{{lazyImageSrc}}" 
           (imageLoad)="onImageLoad()"
           class="lazy-image-container">
      </div>
      
      <div appLazyLoad="https://via.placeholder.com/400x200/ff6b6b/ffffff?text=Lazy+Image+2" 
           class="lazy-image-container">
      </div>
      
      <div appLazyLoad="https://via.placeholder.com/400x200/4ecdc4/ffffff?text=Lazy+Image+3" 
           class="lazy-image-container">
      </div>
    </div>
    
    <div class="code-example">
      <h3>Usage:</h3>
      <pre><code>&lt;div appLazyLoad="image-url.jpg" (imageLoad)="onLoad()"&gt;&lt;/div&gt;</code></pre>
    </div>
  </section>

  <!-- Demo Controls -->
  <section class="directive-section">
    <h2>Demo Controls</h2>
    <div class="demo-controls">
      <button (click)="runAllDirectiveDemos()" class="demo-btn">
        Run All Directive Demos
      </button>
      <p>Check the browser console for detailed demonstrations and logs.</p>
    </div>
  </section>

  <!-- Best Practices -->
  <section class="directive-section">
    <h2>Directive Best Practices</h2>
    <div class="best-practices">
      <div class="practice-grid">
        <div class="practice-card">
          <h3>Attribute Directives</h3>
          <ul>
            <li>Use for DOM manipulation</li>
            <li>Listen to events with @HostListener</li>
            <li>Bind to properties with @HostBinding</li>
            <li>Use Renderer2 for safe DOM access</li>
          </ul>
        </div>
        
        <div class="practice-card">
          <h3>Structural Directives</h3>
          <ul>
            <li>Use * syntax for structural directives</li>
            <li>Inject TemplateRef and ViewContainerRef</li>
            <li>Manage view lifecycle properly</li>
            <li>Provide context to embedded views</li>
          </ul>
        </div>
        
        <div class="practice-card">
          <h3>Performance</h3>
          <ul>
            <li>Clean up event listeners in ngOnDestroy</li>
            <li>Use OnPush change detection when possible</li>
            <li>Avoid heavy computations in getters</li>
            <li>Implement lazy loading for heavy content</li>
          </ul>
        </div>
        
        <div class="practice-card">
          <h3>Testing</h3>
          <ul>
            <li>Test directive behavior in isolation</li>
            <li>Mock dependencies properly</li>
            <li>Test both positive and negative cases</li>
            <li>Verify DOM changes and event handling</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</div>
`;

// Styles simulation
const directiveStyles = `
.directive-examples {
  padding: 20px;
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
}

.directive-section {
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.directive-section h2 {
  color: #495057;
  margin-top: 0;
  border-bottom: 2px solid #007bff;
  padding-bottom: 10px;
}

.example {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 20px;
  margin: 15px 0;
}

.controls {
  margin: 15px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.controls label {
  font-weight: bold;
  color: #495057;
}

.controls select,
.controls input {
  padding: 5px 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
}

.highlight-demo {
  padding: 15px;
  border: 2px dashed #007bff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.highlight-demo:hover {
  border-style: solid;
}

.tooltip-demo {
  margin: 10px;
  padding: 10px 15px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.tooltip-input {
  margin: 10px;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
}

.toggle-btn {
  padding: 10px 20px;
  background-color: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 15px;
}

.unless-content {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 15px;
  margin: 10px 0;
}

.normal-content {
  background-color: #cce5ff;
  border: 1px solid #99d6ff;
  border-radius: 4px;
  padding: 15px;
  margin: 10px 0;
}

.repeat-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 15px;
}

.repeat-item {
  background-color: #e9ecef;
  border: 1px solid #ced4da;
  border-radius: 4px;
  padding: 10px 15px;
  min-width: 100px;
  text-align: center;
}

.repeat-item.first {
  background-color: #d4edda;
  border-color: #c3e6cb;
}

.repeat-item.last {
  background-color: #f8d7da;
  border-color: #f5c6cb;
}

.repeat-item.even {
  background-color: #cce5ff;
  border-color: #99d6ff;
}

.dropdown-container {
  position: relative;
  display: inline-block;
}

.dropdown-trigger {
  padding: 10px 15px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.dropdown-content {
  position: absolute;
  top: 100%;
  left: 0;
  background-color: white;
  border: 1px solid #ced4da;
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 15px;
  min-width: 200px;
  z-index: 1000;
}

.dropdown-content ul {
  list-style: none;
  padding: 0;
  margin: 10px 0 0 0;
}

.dropdown-content li {
  padding: 5px 0;
  border-bottom: 1px solid #e9ecef;
}

.dropdown-content li:last-child {
  border-bottom: none;
}

.form-group {
  margin: 15px 0;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #495057;
}

.auto-focus-input {
  width: 100%;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
}

.auto-focus-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
}

.lazy-image-container {
  width: 100%;
  max-width: 400px;
  margin: 20px 0;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  overflow: hidden;
}

.lazy-image-container.lazy-loaded {
  animation: fadeIn 0.3s ease-in;
}

.lazy-image-container.lazy-error {
  background-color: #f8d7da;
  color: #721c24;
  padding: 20px;
  text-align: center;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.demo-controls {
  text-align: center;
  padding: 20px;
}

.demo-btn {
  padding: 15px 30px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
}

.demo-btn:hover {
  background-color: #0056b3;
}

.best-practices {
  margin-top: 20px;
}

.practice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.practice-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
}

.practice-card h3 {
  margin-top: 0;
  color: #495057;
  font-size: 16px;
}

.practice-card ul {
  margin: 0;
  padding-left: 20px;
}

.practice-card li {
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.4;
}

.code-example {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px;
  margin: 15px 0;
}

.code-example h3 {
  margin-top: 0;
  color: #495057;
  font-size: 14px;
}

.code-example pre {
  background-color: #2d3748;
  color: #e2e8f0;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 0;
}

.code-example code {
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.highlighted {
  transition: background-color 0.3s ease;
}

.tooltip {
  pointer-events: none;
  max-width: 200px;
}

.tooltip-top::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  margin-left: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: #333 transparent transparent transparent;
}

.tooltip-bottom::after {
  content: '';
  position: absolute;
  bottom: 100%;
  left: 50%;
  margin-left: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: transparent transparent #333 transparent;
}

.tooltip-left::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 100%;
  margin-top: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: transparent transparent transparent #333;
}

.tooltip-right::after {
  content: '';
  position: absolute;
  top: 50%;
  right: 100%;
  margin-top: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: transparent #333 transparent transparent;
}

@media (max-width: 768px) {
  .practice-grid {
    grid-template-columns: 1fr;
  }
  
  .repeat-container {
    flex-direction: column;
  }
  
  .controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .dropdown-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
}
`;

export {
  HighlightDirective,
  TooltipDirective,
  UnlessDirective,
  RepeatDirective,
  ClickOutsideDirective,
  AutoFocusDirective,
  LazyLoadDirective,
  DirectiveExamplesComponent,
  directiveTemplate,
  directiveStyles
};