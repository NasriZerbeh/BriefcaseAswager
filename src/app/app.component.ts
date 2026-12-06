import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CvModalService } from './core/cv/cv-modal.service';
import { CvModalComponent } from './shared/cv-modal/cv-modal.component';
import { CatMascotComponent } from './brief-case/cat-mascot/cat-mascot.component';

@Component({
  selector: 'app-root',
  imports: [RouterModule, CvModalComponent, CatMascotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly title = 'BriefcaseAswager';
  readonly cvModal = inject(CvModalService);
}
