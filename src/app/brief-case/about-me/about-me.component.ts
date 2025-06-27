import { Component } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';


@Component({
  selector: 'app-about-me',
  imports: [],
  templateUrl: './about-me.component.html',
  styleUrl: './about-me.component.css'
})
export class AboutMeComponent {
constructor(private breakpointObserver: BreakpointObserver) {}
public isMobile = false;

ngOnInit(): void {
  this.breakpointObserver
    .observe([Breakpoints.XSmall]) // Puedes usar Breakpoints.Small también si prefieres
    .subscribe(result => {
      this.isMobile = result.matches;
    });
}
}
