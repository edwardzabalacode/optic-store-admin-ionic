import { Injectable, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map, shareReplay, distinctUntilChanged } from 'rxjs/operators';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';

export type TailwindBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface BreakpointConfig {
  name: TailwindBreakpoint;
  minWidth: number;
  mediaQuery: string;
}

@Injectable({
  providedIn: 'root'
})
export class BreakpointService {
  private breakpointObserver = inject(BreakpointObserver);
  
  // Tailwind CSS breakpoints configuration
  private readonly tailwindBreakpoints: BreakpointConfig[] = [
    { name: 'xs', minWidth: 0, mediaQuery: '(max-width: 639.98px)' },
    { name: 'sm', minWidth: 640, mediaQuery: '(min-width: 640px)' },
    { name: 'md', minWidth: 768, mediaQuery: '(min-width: 768px)' },
    { name: 'lg', minWidth: 1024, mediaQuery: '(min-width: 1024px)' },
    { name: 'xl', minWidth: 1280, mediaQuery: '(min-width: 1280px)' },
    { name: '2xl', minWidth: 1536, mediaQuery: '(min-width: 1536px)' }
  ];

  // Cache for breakpoint states
  private breakpointCache = new Map<string, Observable<boolean>>();
  private currentBreakpoint$ = new BehaviorSubject<TailwindBreakpoint>('lg');

  // Touch device detection
  private isTouch$ = new BehaviorSubject<boolean>(this.detectTouchDevice());

  constructor() {
    this.initializeBreakpointDetection();
  }

  /**
   * Get current breakpoint as observable
   */
  getCurrentBreakpoint(): Observable<TailwindBreakpoint> {
    return this.currentBreakpoint$.asObservable().pipe(distinctUntilChanged());
  }

  /**
   * Check if viewport matches specific breakpoint
   */
  isBreakpoint(breakpoint: TailwindBreakpoint): Observable<boolean> {
    const cacheKey = `breakpoint-${breakpoint}`;
    
    if (this.breakpointCache.has(cacheKey)) {
      return this.breakpointCache.get(cacheKey)!;
    }

    const config = this.getBreakpointConfig(breakpoint);
    const observable = this.breakpointObserver.observe(config.mediaQuery).pipe(
      map(result => result.matches),
      distinctUntilChanged(),
      shareReplay(1)
    );

    this.breakpointCache.set(cacheKey, observable);
    return observable;
  }

  /**
   * Mobile device detection (xs breakpoint)
   */
  get isMobile$(): Observable<boolean> {
    return this.isBreakpoint('xs');
  }

  /**
   * Tablet device detection (sm to lg)
   */
  get isTablet$(): Observable<boolean> {
    return combineLatest([
      this.isBreakpoint('sm'),
      this.isBreakpoint('lg')
    ]).pipe(
      map(([isSmUp, isLgUp]) => isSmUp && !isLgUp),
      distinctUntilChanged(),
      shareReplay(1)
    );
  }

  /**
   * Desktop device detection (lg and up)
   */
  get isDesktop$(): Observable<boolean> {
    return this.isBreakpoint('lg');
  }

  /**
   * Check if device is touch-enabled
   */
  get isTouchDevice$(): Observable<boolean> {
    return this.isTouch$.asObservable();
  }

  /**
   * Get breakpoint value in pixels
   */
  getBreakpointValue(breakpoint: TailwindBreakpoint): number {
    const config = this.getBreakpointConfig(breakpoint);
    return config.minWidth;
  }

  /**
   * Get Tailwind breakpoint name for current viewport
   */
  getTailwindBreakpoint(): TailwindBreakpoint {
    return this.currentBreakpoint$.value;
  }

  /**
   * Check if current viewport is at or above specified breakpoint
   */
  isBreakpointUp(breakpoint: TailwindBreakpoint): Observable<boolean> {
    const targetValue = this.getBreakpointValue(breakpoint);
    
    return this.getCurrentBreakpoint().pipe(
      map(current => this.getBreakpointValue(current) >= targetValue),
      distinctUntilChanged()
    );
  }

  /**
   * Check if current viewport is below specified breakpoint
   */
  isBreakpointDown(breakpoint: TailwindBreakpoint): Observable<boolean> {
    const targetValue = this.getBreakpointValue(breakpoint);
    
    return this.getCurrentBreakpoint().pipe(
      map(current => this.getBreakpointValue(current) < targetValue),
      distinctUntilChanged()
    );
  }

  /**
   * Get device orientation
   */
  get orientation$(): Observable<'portrait' | 'landscape'> {
    return this.breakpointObserver.observe('(orientation: portrait)').pipe(
      map(result => result.matches ? 'portrait' : 'landscape'),
      distinctUntilChanged(),
      shareReplay(1)
    );
  }

  /**
   * Check if device is in portrait mode
   */
  get isPortrait$(): Observable<boolean> {
    return this.orientation$.pipe(
      map(orientation => orientation === 'portrait')
    );
  }

  /**
   * Check if device is in landscape mode
   */
  get isLandscape$(): Observable<boolean> {
    return this.orientation$.pipe(
      map(orientation => orientation === 'landscape')
    );
  }

  /**
   * Custom RxJS operator for responsive patterns
   */
  static responsive<T>(
    xs?: T,
    sm?: T,
    md?: T,
    lg?: T,
    xl?: T,
    xxl?: T
  ) {
    return (source: Observable<TailwindBreakpoint>) =>
      source.pipe(
        map(breakpoint => {
          switch (breakpoint) {
            case 'xs': return xs;
            case 'sm': return sm || xs;
            case 'md': return md || sm || xs;
            case 'lg': return lg || md || sm || xs;
            case 'xl': return xl || lg || md || sm || xs;
            case '2xl': return xxl || xl || lg || md || sm || xs;
            default: return xs;
          }
        })
      );
  }

  private initializeBreakpointDetection(): void {
    // Create observables for all breakpoints and determine current one
    const breakpointObservables = this.tailwindBreakpoints.map(config => 
      this.breakpointObserver.observe(config.mediaQuery).pipe(
        map(result => ({ breakpoint: config.name, matches: result.matches }))
      )
    );

    // Combine all breakpoint observables to determine current breakpoint
    combineLatest(breakpointObservables).pipe(
      map(results => {
        // Find the largest matching breakpoint
        const matchingBreakpoints = results
          .filter(result => result.matches)
          .map(result => result.breakpoint);

        if (matchingBreakpoints.length === 0) {
          return 'xs' as TailwindBreakpoint;
        }

        // Return the largest breakpoint (last in our ordered array)
        const sortedMatches = matchingBreakpoints.sort((a, b) => {
          const aIndex = this.tailwindBreakpoints.findIndex(bp => bp.name === a);
          const bIndex = this.tailwindBreakpoints.findIndex(bp => bp.name === b);
          return bIndex - aIndex;
        });

        return sortedMatches[0];
      }),
      distinctUntilChanged()
    ).subscribe(breakpoint => {
      this.currentBreakpoint$.next(breakpoint);
    });
  }

  private getBreakpointConfig(breakpoint: TailwindBreakpoint): BreakpointConfig {
    const config = this.tailwindBreakpoints.find(bp => bp.name === breakpoint);
    if (!config) {
      throw new Error(`Invalid breakpoint: ${breakpoint}`);
    }
    return config;
  }

  private detectTouchDevice(): boolean {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      // @ts-ignore
      navigator.msMaxTouchPoints > 0
    );
  }
}