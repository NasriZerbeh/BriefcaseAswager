import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BriefCaseComponent } from './brief-case.component';

describe('BriefCaseComponent', () => {
  let component: BriefCaseComponent;
  let fixture: ComponentFixture<BriefCaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BriefCaseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BriefCaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
