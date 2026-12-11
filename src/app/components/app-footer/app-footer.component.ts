import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-app-footer',
  templateUrl: './app-footer.component.html',
  styleUrls: ['./app-footer.component.scss'],
  standalone: false,
})
export class AppFooterComponent {
  @Input() isDark?: boolean;

  constructor(private router: Router, public themeService: ThemeService) {}

  ngOnInit(): void {
    if (this.isDark === undefined) {
      this.isDark = this.themeService.isDark;
    }
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }

  goFavorites(): void {
    this.router.navigate(['/favorites']);
  }

  goVeganIdeas(): void {
  this.router.navigate(['/vegan-ideas']);
}

  get activeDark(): boolean {
    return this.isDark !== undefined ? this.isDark : this.themeService.isDark;
  }
}