import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PipelineNode, PortfolioI18nService } from '../../../core/i18n/portfolio-i18n.service';
import { CatMascotComponent } from '../../../brief-case/cat-mascot/cat-mascot.component';

@Component({
  selector: 'app-pipeline-visualizer',
  standalone: true,
  imports: [CommonModule, CatMascotComponent],
  templateUrl: './pipeline-visualizer.component.html',
  styleUrl: './pipeline-visualizer.component.css'
})
export class PipelineVisualizerComponent {
  readonly i18n = inject(PortfolioI18nService);
  readonly selectedNodeId = signal<string>('redis');

  readonly activeNode = computed<PipelineNode>(() => {
    const nodes = this.i18n.copy().pipeline.nodes;
    return nodes.find((node) => node.id === this.selectedNodeId()) ?? nodes[0];
  });

  selectNode(nodeId: string): void {
    this.selectedNodeId.set(nodeId);
  }
}
