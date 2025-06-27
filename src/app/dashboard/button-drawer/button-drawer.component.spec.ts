import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonDrawerComponent } from './button-drawer.component';

describe('ButtonDrawerComponent', () => {
  let component: ButtonDrawerComponent;
  let fixture: ComponentFixture<ButtonDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonDrawerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ButtonDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
