import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-technologies',
  imports: [CommonModule],
  templateUrl: './technologies.component.html',
  styleUrl: './technologies.component.css'
})
export class TechnologiesComponent {
  activeIndex = 0;

  readonly items = [
    {
      title: 'Backend',
      icon: 'pi pi-server',
      headline: 'C# · .NET 8+ · ASP.NET Core · REST APIs · JWT',
      detail: 'Secure multi-tenant SaaS backends and business APIs.'
    },
    {
      title: 'Frontend',
      icon: 'pi pi-desktop',
      headline: 'Angular · TypeScript · PrimeNG · HTML · CSS',
      detail: 'Componentized UI, responsive layouts and clean UX flows.'
    },
    {
      title: 'Data',
      icon: 'pi pi-database',
      headline: 'SQL Server · PostgreSQL · EF Core',
      detail: 'Reliable schemas, migrations and query optimization.'
    },
    {
      title: 'Integrations',
      icon: 'pi pi-link',
      headline: 'Payment APIs · External Services',
      detail: 'Async workflows, webhooks and resilient integrations.'
    },
    {
      title: 'Engineering',
      icon: 'pi pi-cog',
      headline: 'Git · Docker Basics · CI/CD Mindset · Unit Testing',
      detail: 'Maintainable architecture, clean code and production focus.'
    },
    {
      title: 'Business Focus',
      icon: 'pi pi-briefcase',
      headline: 'SaaS products · Financial logic · Scalable modules',
      detail: 'End-to-end delivery from requirement to deployment.'
    }
  ];

  toggle(index: number): void {
    this.activeIndex = this.activeIndex === index ? -1 : index;
  }
}
