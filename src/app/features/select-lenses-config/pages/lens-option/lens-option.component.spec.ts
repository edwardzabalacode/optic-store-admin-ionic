import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LensOptionComponent } from './lens-option.component';

describe('LensOptionComponent', () => {
  let component: LensOptionComponent;
  let fixture: ComponentFixture<LensOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LensOptionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LensOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
