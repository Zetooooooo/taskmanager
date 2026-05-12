import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <header class="topbar">
        <a routerLink="/tasks" class="logo">
          <span class="logo-mark">TM</span>
          <span class="logo-text">TaskManager</span>
        </a>
        <nav class="nav">
          <a routerLink="/tasks" routerLinkActive="active" class="nav-link">Feladatok</a>
          <a routerLink="/tasks/new" class="btn-new">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            Új feladat
          </a>
        </nav>
      </header>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell { display: flex; flex-direction: column; min-height: 100vh; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 32px; height: 56px;
      border-bottom: 1px solid var(--border);
      background: var(--bg);
      position: sticky; top: 0; z-index: 100;
    }

    .logo { display: flex; align-items: center; gap: 10px; }
    .logo-mark {
      width: 28px; height: 28px;
      background: var(--accent); color: var(--bg);
      display: flex; align-items: center; justify-content: center;
      border-radius: 6px;
      font-family: 'Syne', sans-serif; font-weight: 800; font-size: 11px;
      letter-spacing: 0.02em;
    }
    .logo-text {
      font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px;
      color: var(--text); letter-spacing: -0.02em;
    }

    .nav { display: flex; align-items: center; gap: 8px; }

    .nav-link {
      font-size: 13px; font-weight: 400; color: var(--text-muted);
      padding: 6px 12px; border-radius: var(--radius-sm);
      transition: color var(--transition), background var(--transition);
      &:hover { color: var(--text); background: var(--bg-3); }
      &.active { color: var(--text); }
    }

    .btn-new {
      display: flex; align-items: center; gap: 6px;
      background: var(--accent); color: var(--bg);
      font-size: 13px; font-weight: 500;
      padding: 7px 14px; border-radius: var(--radius-sm);
      transition: opacity var(--transition);
      font-family: 'DM Sans', sans-serif;
      &:hover { opacity: 0.88; }
    }

    .content { flex: 1; }
  `]
})
export class AppComponent {}
