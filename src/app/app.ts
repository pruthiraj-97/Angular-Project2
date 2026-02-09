import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';
import { UiButton } from './ui-button/ui-button';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  imports: [CommonModule, RouterOutlet, RouterLink, UiButton]
})
export class App {
  title = 'HashedIn Meme Forum';
  authService = inject(AuthService);

  logout() {
    this.authService.logout();
  }
}
