import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { IonicModule } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

// Mock Storage para resolver el problema de dependencias
export class MockStorage {
  private store: { [key: string]: any } = {};

  async get(key: string): Promise<any> {
    return this.store[key] || null;
  }

  async set(key: string, value: any): Promise<any> {
    this.store[key] = value;
    return value;
  }

  async remove(key: string): Promise<any> {
    const value = this.store[key];
    delete this.store[key];
    return value;
  }

  async clear(): Promise<void> {
    this.store = {};
  }

  async keys(): Promise<string[]> {
    return Object.keys(this.store);
  }

  async length(): Promise<number> {
    return Object.keys(this.store).length;
  }

  async create(): Promise<Storage> {
    return this as any;
  }
}

// Mock ActivatedRoute
export const mockActivatedRoute = {
  snapshot: {
    paramMap: {
      get: (key: string) => null
    },
    queryParams: {},
    params: {}
  },
  paramMap: of(new Map()),
  queryParams: of({}),
  params: of({})
};

// Mock Router
export const mockRouter = {
  navigate: jasmine.createSpy('navigate').and.returnValue(Promise.resolve(true)),
  navigateByUrl: jasmine.createSpy('navigateByUrl').and.returnValue(Promise.resolve(true)),
  url: '/'
};

// Configuración base del TestBed para componentes de Ionic
export const getIonicTestingModule = () => {
  return {
    imports: [
      HttpClientTestingModule,
      IonicModule.forRoot()
    ],
    providers: [
      { provide: Storage, useClass: MockStorage },
      { provide: ActivatedRoute, useValue: mockActivatedRoute },
      { provide: Router, useValue: mockRouter }
    ]
  };
};

// Helper para configurar TestBed rápidamente
export const configureIonicTestingModule = (additionalProviders: any[] = [], additionalImports: any[] = []) => {
  const baseConfig = getIonicTestingModule();
  
  return TestBed.configureTestingModule({
    imports: [
      ...baseConfig.imports,
      ...additionalImports
    ],
    providers: [
      ...baseConfig.providers,
      ...additionalProviders
    ]
  });
};