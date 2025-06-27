import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TooltipClasses, TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-contacts',
  imports: [ButtonModule, TooltipModule],
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.css'
})
export class ContactsComponent {

}
