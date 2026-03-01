import { Component, computed, inject, signal, effect, HostListener } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth-service';
import { SettingsService } from './core/services/settings/settings';
import { TaglineService } from './core/services/tagline.service';
import { ThemeService } from './core/services/theme.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private router = inject(Router);
  private authService = inject(AuthService);
  private settingsService = inject(SettingsService);
  private taglineService = inject(TaglineService);
  private themeService = inject(ThemeService);

  isAuthenticated = this.authService.isAuthenticated;
  settings = this.settingsService.settings;
  currentUrl = signal('');
  
  showHeader = computed(() => {
    const isAuth = this.isAuthenticated();
    const url = this.currentUrl();
    return isAuth && url !== '/login' ;//&& url !== '/'
  });

  currentTheme = this.themeService.currentTheme;
  taglines = this.taglineService.taglines;
  activeTagline = this.taglineService.activeTagline;
  profileMenuOpen = signal(false);

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentUrl.set(event.url);
      this.profileMenuOpen.set(false);
    });

    effect(() => {
      const settings = this.settings();
      if (settings) {
        this.themeService.setTheme(settings.theme);
      }
    });
  }

  toggleTheme() {
    const current = this.settings();
    if (current) {
      const newTheme = current.theme === 'light' ? 'dark' : 'light';
      this.settingsService.updateSettings({ ...current, theme: newTheme }).subscribe();
    }
  }

  logout() {
    this.profileMenuOpen.set(false);
    this.authService.logout();
    this.settingsService.clearSettings();
  }

  toggleProfileMenu() {
    this.profileMenuOpen.update(v => !v);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.profile-menu')) {
      this.profileMenuOpen.set(false);
    }
  }
}
