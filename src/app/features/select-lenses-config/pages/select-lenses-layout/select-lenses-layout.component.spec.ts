import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectLensesLayoutComponent } from './select-lenses-layout.component';

describe('SelectLensesLayoutComponent', () => {
  let component: SelectLensesLayoutComponent;
  let fixture: ComponentFixture<SelectLensesLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectLensesLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelectLensesLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
