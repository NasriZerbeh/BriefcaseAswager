import { Component } from '@angular/core';

@Component({
  selector: 'app-details-about-me',
  imports: [],
  templateUrl: './details-about-me.component.html',
  styleUrl: './details-about-me.component.css'
})
export class DetailsAboutMeComponent {
calcularEdad(): number {
  const fechaNacimiento = new Date(2003,3,23);
  const hoy = new Date();
  let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();

  const mesActual = hoy.getMonth();
  const diaActual = hoy.getDate();
  const mesNacimiento = fechaNacimiento.getMonth();
  const diaNacimiento = fechaNacimiento.getDate();

  // Si todavía no ha cumplido años este año, restamos 1
  if (mesActual < mesNacimiento || (mesActual === mesNacimiento && diaActual < diaNacimiento)) {
    edad--;
  }

  return edad;
}
}
