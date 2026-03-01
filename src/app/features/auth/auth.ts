import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-auth',
  imports: [CommonModule],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
  animations:[
    trigger('fadeSlide',[
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        animate('400ms ease-out', style({ opacity: 1, transform: 'none' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0 })),
      ]),
    ])
  ]
})
export class Auth {
  theme: 'light' | 'dark' = 'light';
  email:string='';
  password:string='';
   taglines = [
    'Organize your expenses effortlessly',
    'Track income and spending smartly',
    'Visualize your financial habits',
    'Stay in control of your money',
  ];

  visibleTaglines: string[] = [];
  expanded = false;

  ngOnInit() {
    this.toggleTaglines();
    setInterval(() => this.toggleTaglines(), 4000);
  }

  toggleTaglines() {
    this.expanded = !this.expanded;
    this.visibleTaglines = this.expanded
      ? [...this.taglines]
      : [this.taglines[0]];
  }

  

}
