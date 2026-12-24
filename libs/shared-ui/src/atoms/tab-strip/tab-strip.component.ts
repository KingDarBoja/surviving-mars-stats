import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type TabStripItem = {
  id: string;
  label: string;
  count?: number;
  icon?: string;
};

@Component({
  standalone: true,
  selector: 'sms-tab-strip',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tab-strip flex flex-wrap gap-1" role="tablist">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          class="hud-tab"
          [class.hud-tab--active]="tab.id === activeTab()"
          [attr.aria-selected]="tab.id === activeTab()"
          (click)="tabChange.emit(tab.id)"
        >
          @if (tab.icon) {
            <mat-icon aria-hidden="true">{{ tab.icon }}</mat-icon>
          }
          <span>{{ tab.label }}</span>
          @if (tab.count !== undefined) {
            <span class="tab-count sms-telemetry-value">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: [
    `
      .tab-strip {
        border-bottom: 1px solid var(--sms-border);
        padding-bottom: 0;
      }

      .hud-tab {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 14px;
        cursor: pointer;
        border: 1px solid transparent;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--sms-text-secondary);
        font-family: var(--sms-font-display);
        font-size: 0.85rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }

        &:hover {
          color: var(--sms-text-primary);
          background-color: var(--sms-accent-cyan-soft);
        }
      }

      .hud-tab--active {
        color: var(--sms-accent-gold);
        border-bottom-color: var(--sms-accent-gold);
        background-color: var(--sms-accent-gold-soft);
      }

      .tab-count {
        font-size: 0.72rem;
        opacity: 0.8;
      }
    `,
  ],
})
export class TabStripComponent {
  readonly tabs = input.required<readonly TabStripItem[]>();
  readonly activeTab = input.required<string>();
  readonly tabChange = output<string>();
}
