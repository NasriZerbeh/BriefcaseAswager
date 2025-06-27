import { Component, Output, Input, EventEmitter } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-passwordbox',
  imports: [FloatLabel, InputTextModule, FormsModule],
  templateUrl: './passwordbox.component.html',
  styleUrl: './passwordbox.component.css'
})
export class PasswordboxComponent {
  @Input() icon: string = '';
  @Input() label: string = '';
  @Output() valueChange = new EventEmitter<string>();
  inputFocused: boolean = false;
  showPassword: boolean = false;

  value: string = '';

  onInputChange(event: Event) {
    this.value = (event.target as HTMLInputElement).value;
    this.valueChange.emit(this.value); // Enviar valor al padre
  }
}
