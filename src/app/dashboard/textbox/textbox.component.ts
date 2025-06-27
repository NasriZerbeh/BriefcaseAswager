import { Component, Output, Input, EventEmitter } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-textbox',
  imports: [FloatLabel, InputTextModule, FormsModule],
  templateUrl: './textbox.component.html',
  styleUrl: './textbox.component.css'
})
export class TextboxComponent {
  @Input() icon: string = '';
  @Input() label: string = '';
  @Output() valueChange = new EventEmitter<string>();
  inputFocused: boolean = false;

  value: string = '';

  onInputChange(event: Event) {
    this.value = (event.target as HTMLInputElement).value;
    this.valueChange.emit(this.value); // Enviar valor al padre
  }
}
