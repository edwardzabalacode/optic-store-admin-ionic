import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LensTypeComponent } from './lens-type.component';

describe('LensTypeComponent', () => {
  let component: LensTypeComponent;
  let fixture: ComponentFixture<LensTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LensTypeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LensTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
