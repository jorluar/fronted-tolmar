import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RptVtaUtilComponent } from './rpt-vta-util.component';

describe('RptVtaUtilComponent', () => {
  let component: RptVtaUtilComponent;
  let fixture: ComponentFixture<RptVtaUtilComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RptVtaUtilComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RptVtaUtilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
