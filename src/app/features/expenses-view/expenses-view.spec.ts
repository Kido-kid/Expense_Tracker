import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpensesView } from './expenses-view';

describe('ExpensesView', () => {
  let component: ExpensesView;
  let fixture: ComponentFixture<ExpensesView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpensesView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExpensesView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
