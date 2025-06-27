import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsAboutMeComponent } from './details-about-me.component';

describe('DetailsAboutMeComponent', () => {
  let component: DetailsAboutMeComponent;
  let fixture: ComponentFixture<DetailsAboutMeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailsAboutMeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailsAboutMeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
