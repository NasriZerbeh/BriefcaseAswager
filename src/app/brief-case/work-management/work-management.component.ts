import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-work-management',
  imports: [CommonModule],
  templateUrl: './work-management.component.html',
  styleUrl: './work-management.component.css'
})
export class WorkManagementComponent {
  activeIndex = 0;
  detailAnimating = false;

  readonly tools = [
    {
      label: 'Visual Studio + VS Code',
      icon: 'pi pi-microsoft',
      colorClass: 'c-vs',
      detail: 'Main IDE flow for backend, frontend, debugging and refactors.'
    },
    {
      label: 'Git + GitHub',
      icon: 'pi pi-github',
      colorClass: 'c-git',
      detail: 'Branch strategy, pull requests and clean versioned collaboration.'
    },
    {
      label: 'ClickUp + Trello',
      icon: 'pi pi-bolt',
      colorClass: 'c-clickup',
      detail: 'Task planning, sprint visibility and priority tracking.'
    },
    {
      label: 'Slack',
      icon: 'pi pi-slack',
      colorClass: 'c-slack',
      detail: 'Fast async communication, blockers sync and delivery alignment.'
    },
    {
      label: 'CI Mindset',
      icon: 'pi pi-sync',
      colorClass: 'c-ci',
      detail: 'Frequent incremental delivery, verification and release confidence.'
    },
    {
      label: 'Quality Focus',
      icon: 'pi pi-shield',
      colorClass: 'c-quality',
      detail: 'Readable maintainable code, safer changes and production reliability.'
    }
  ];

  selectTool(index: number): void {
    if (this.activeIndex === index) return;
    this.activeIndex = index;
    this.detailAnimating = true;
    setTimeout(() => {
      this.detailAnimating = false;
    }, 380);
  }
}
