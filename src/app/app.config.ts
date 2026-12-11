import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { authFeature } from './features/auth/store/auth.reducer';
import * as authEffects from './features/auth/store/auth.effects';
import { diplomasFeature } from './features/diplomas/store/diplomas.reducer';
import * as diplomasEffects from './features/diplomas/store/diplomas.effects';
import { examsFeature } from './features/exams/store/exams.reducer';
import * as examsEffects from './features/exams/store/exams.effects';
import { accountFeature } from './features/account/store/account.reducer';
import * as accountEffects from './features/account/store/account.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideStore({
      [authFeature.name]: authFeature.reducer,
      [diplomasFeature.name]: diplomasFeature.reducer,
      [examsFeature.name]: examsFeature.reducer,
      [accountFeature.name]: accountFeature.reducer,
    }),
    provideEffects(authEffects, diplomasEffects, examsEffects, accountEffects),
  ],
};
