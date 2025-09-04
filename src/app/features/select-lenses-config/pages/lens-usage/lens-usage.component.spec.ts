import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LensUsageComponent } from './lens-usage.component';

describe('LensUsageComponent', () => {
  let component: LensUsageComponent;
  let fixture: ComponentFixture<LensUsageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LensUsageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LensUsageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
