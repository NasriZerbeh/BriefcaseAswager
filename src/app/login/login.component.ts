import { Component } from '@angular/core';
import { TextboxComponent } from '../textbox/textbox.component';
import { PasswordboxComponent } from '../passwordbox/passwordbox.component';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-login',
  imports: [TextboxComponent, PasswordboxComponent, FormsModule, ButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  user: string = '';
  password: string = '';

  Testing(): void {
    alert(`Username: ${this.user}. Password: Secret, but test is ${this.password}`);
  }
}
