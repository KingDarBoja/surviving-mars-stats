import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { StatusBadgeComponent } from '../../atoms';

@Component({
  standalone: true,
  selector: 'sms-side-drawer-panel',
  imports: [MatButtonModule, MatIconModule, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="drawer-backdrop"
        aria-hidden="true"
        (click)="closed.emit()"
      ></div>
      <aside
        class="drawer-panel sms-hud-panel"
        role="dialog"
        [attr.aria-label]="title()"
      >
        <header class="sms-hud-header flex items-center justify-between gap-2 px-3 py-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <h3 class="m-0 text-sm font-bold tracking-widest truncate">
              {{ title() }}
            </h3>
            @if (badge(); as badgeText) {
              <sms-status-badge [label]="badgeText" tone="gold" />
            }
          </div>
          <button
            mat-icon-button
            type="button"
            aria-label="Close detail panel"
            (click)="closed.emit()"
          >
            <mat-icon>close</mat-icon>
          </button>
        </header>
        <div class="drawer-body p-4 flex flex-col gap-3">
          <ng-content />
        </div>
      </aside>
    }
  `,
  styles: [
    `
      .drawer-backdrop {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(4, 8, 15, 0.6);
        backdrop-filter: blur(2px);
      }

      .drawer-panel {
        position: fixed;
        top: 68px;
        right: 0;
        bottom: 0;
        z-index: 70;
        width: min(440px, 96vw);
        display: flex;
        flex-direction: column;
        background-color: var(--sms-bg-surface-glass);
        border-left: 2px solid var(--sms-accent-gold);
        backdrop-filter: blur(12px);
      }

      .drawer-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
      }
    `,
  ],
})
export class SideDrawerPanelComponent {
  readonly open = input(false);
  readonly title = input('');
  readonly badge = input<string | null>(null);
  readonly closed = output<void>();

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open()) {
      this.closed.emit();
    }
  }
}
