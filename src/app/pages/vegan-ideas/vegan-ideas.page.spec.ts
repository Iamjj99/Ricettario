import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VeganIdeasPage } from './vegan-ideas.page';

describe('VeganIdeasPage', () => {
  let component: VeganIdeasPage;
  let fixture: ComponentFixture<VeganIdeasPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(VeganIdeasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
