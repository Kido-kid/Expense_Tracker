import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TaglineService {
  readonly taglines = [
    'Organize your expenses effortlessly',
    'Track income and spending smartly',
    'Visualize your financial habits',
    'Stay in control of your money',
  ];

  activeTagline = signal(0);

  constructor() {
    setInterval(() => {
      this.activeTagline.set((this.activeTagline() + 1) % this.taglines.length);
    }, 3000);
  }
}
