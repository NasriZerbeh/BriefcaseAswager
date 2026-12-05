import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipelineVisualizerComponent } from './pipeline-visualizer.component';

describe('PipelineVisualizerComponent', () => {
  let component: PipelineVisualizerComponent;
  let fixture: ComponentFixture<PipelineVisualizerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PipelineVisualizerComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PipelineVisualizerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should default to redis node showing -60% latency', () => {
    expect(component.activeNode().id).toBe('redis');
    expect(component.activeNode().shortMetric).toContain('-60%');
  });

  it('should switch telemetry when clicking another pipeline node', () => {
    component.selectNode('api');
    fixture.detectChanges();
    expect(component.activeNode().id).toBe('api');
    expect(component.activeNode().label).toBe('.NET 8+ API');
  });
});
