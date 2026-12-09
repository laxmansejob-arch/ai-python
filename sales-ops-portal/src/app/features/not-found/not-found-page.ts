import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <h1>Page not found</h1>
    <p>The page you asked for does not exist or has moved.</p>
    <a routerLink="/dashboard" class="btn btn-primary">Go to the dashboard</a>
  `,
})
export class NotFoundPage {}
