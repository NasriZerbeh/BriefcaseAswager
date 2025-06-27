import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardChartDonutComponent } from './card-chart-donut.component';

describe('CardChartDonutComponent', () => {
  let component: CardChartDonutComponent;
  let fixture: ComponentFixture<CardChartDonutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardChartDonutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardChartDonutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
