import { APP_INITIALIZER, EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AuthService } from './core/services/auth.service';
import { PwaService } from './core/services/pwa.service';
import { ThemeService } from './core/services/theme.service';

export const appConfigProviders: EnvironmentProviders = makeEnvironmentProviders([
  provideAnimationsAsync(),
  {
    provide: APP_INITIALIZER,
    useFactory: (authService: AuthService, theme: ThemeService, pwa: PwaService) => () => {
      theme.init();
      pwa.init();
      return authService.loadCurrentUser();
    },
    deps: [AuthService, ThemeService, PwaService],
    multi: true
  }
]);
