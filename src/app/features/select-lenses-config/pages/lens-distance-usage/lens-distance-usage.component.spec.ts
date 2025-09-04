import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LensDistanceUsageComponent } from './lens-distance-usage.component';

describe('LensDistanceUsageComponent', () => {
  let component: LensDistanceUsageComponent;
  let fixture: ComponentFixture<LensDistanceUsageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LensDistanceUsageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LensDistanceUsageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
