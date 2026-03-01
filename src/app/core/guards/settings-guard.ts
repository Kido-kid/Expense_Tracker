import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SettingsService } from '../services/settings/settings';
import { map } from 'rxjs';

export const settingsGuard: CanActivateFn = (route, state) => {
  const settingsService = inject(SettingsService);
  const router = inject(Router);

  return settingsService.loadSettings().pipe(
    map(settings => {
      if (settings) {
        return true;
      }
      router.navigate(['/settings']);
      return false;
    })
  );
};
