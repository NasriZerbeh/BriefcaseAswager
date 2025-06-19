import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardProgressBarsComponent } from './card-progress-bars.component';

describe('CardProgressBarsComponent', () => {
  let component: CardProgressBarsComponent;
  let fixture: ComponentFixture<CardProgressBarsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardProgressBarsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardProgressBarsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
