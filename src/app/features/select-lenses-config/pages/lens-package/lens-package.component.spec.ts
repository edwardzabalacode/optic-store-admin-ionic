import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LensPackageComponent } from './lens-package.component';

describe('LensPackageComponent', () => {
  let component: LensPackageComponent;
  let fixture: ComponentFixture<LensPackageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LensPackageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LensPackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
