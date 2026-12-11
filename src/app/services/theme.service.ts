import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'ricettario_dark_bg';
  private readonly darkSubject = new BehaviorSubject<boolean>(this.readInitialState());

  readonly isDark$ = this.darkSubject.asObservable();

  get isDark(): boolean {
    return this.darkSubject.value;
  }

  toggleDark(): void {
    this.setDark(!this.darkSubject.value);
  }

  setDark(value: boolean): void {
    this.darkSubject.next(value);
    try {
      localStorage.setItem(this.storageKey, String(value));
    } catch {
      // ignora errori di storage in ambienti ristretti
    }
  }

  private readInitialState(): boolean {
    try {
      return localStorage.getItem(this.storageKey) === 'true';
    } catch {
      return false;
    }
  }
}