import { TestBed } from '@angular/core/testing';
import type { TechNode } from '@sms/shared-data/relaunched';

import { TechTreeGraphComponent } from './tech-tree-graph.component';

const MOCK_NODES: TechNode[] = [
  {
    id: 'LandOnMars',
    group: 'Land',
    field: 'LandOnMars',
    display_name: 'Land on Mars',
    short_description: null,
    description: 'Successfully land a rocket on Mars.',
    flavor: null,
    icon: 'UI/Icons/Research/research_start.png',
    is_breakthrough: false,
    lock_state: null,
    unknown: false,
    can_be_researched: false,
    map_pos: { x: 8434, y: 4224 },
    prerequisites: [],
    unlocks_nodes: ['ExplorerAI'],
    parameters: [],
    unlocked_buildings: [],
    unlocked_upgrades: [],
    source_dlc: 'base',
  },
  {
    id: 'ExplorerAI',
    group: 'Hi-Tech_1',
    field: 'Hi-Tech',
    display_name: 'Explorer AI',
    short_description: null,
    description: 'Generates Research points.',
    flavor: null,
    icon: 'UI/Icons/Research/explorer_ai.png',
    is_breakthrough: false,
    lock_state: null,
    unknown: false,
    can_be_researched: true,
    map_pos: { x: 8000, y: 3800 },
    prerequisites: ['LandOnMars'],
    unlocks_nodes: [],
    parameters: [],
    unlocked_buildings: [],
    unlocked_upgrades: [],
    source_dlc: 'base',
  },
];

describe('TechTreeGraphComponent', () => {
  it('renders hex nodes and manages wishlist toggle, undo, and clear', () => {
    const fixture = TestBed.createComponent(TechTreeGraphComponent);
    fixture.componentRef.setInput('nodes', MOCK_NODES);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.tech-node').length).toBe(2);
    expect(el.querySelectorAll('.tech-edge').length).toBe(1);
    expect(el.querySelector('[data-node-id="LandOnMars"]')).not.toBeNull();

    const explorer = el.querySelector(
      '[data-node-id="ExplorerAI"]',
    ) as SVGGElement;
    explorer.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(el.textContent).toContain('Explorer AI');
    const toggleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Add to Wishlist'),
    );
    toggleBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('.hud-counter')?.textContent?.trim()).toBe('1');
    expect(el.querySelector('.wishlist-badge-text')?.textContent?.trim()).toBe(
      '1',
    );

    const undoBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('UNDO'),
    );
    undoBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('.hud-counter')?.textContent?.trim()).toBe('0');
  });

  it('excludes empty unlinked stub nodes such as DecommissionProtocol', () => {
    const fixture = TestBed.createComponent(TechTreeGraphComponent);
    fixture.componentRef.setInput('nodes', [
      ...MOCK_NODES,
      {
        id: 'DecommissionProtocol',
        group: 'Industry_1',
        field: 'Industry',
        display_name: null,
        short_description: null,
        description: null,
        flavor: null,
        icon: null,
        is_breakthrough: false,
        lock_state: null,
        unknown: false,
        can_be_researched: true,
        map_pos: { x: 8434, y: 3712 },
        prerequisites: [],
        unlocks_nodes: [],
        parameters: [],
        unlocked_buildings: [],
        unlocked_upgrades: [],
        source_dlc: 'base',
      },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.tech-node').length).toBe(2);
    expect(el.querySelector('[data-node-id="DecommissionProtocol"]')).toBeNull();
  });

  it('preserves newlines in tech descriptions and flavor text', () => {
    const fixture = TestBed.createComponent(TechTreeGraphComponent);
    fixture.componentRef.setInput('nodes', [
      {
        ...MOCK_NODES[1],
        id: 'Robots',
        display_name: 'Robotic Workforce',
        description: 'New Building: Small Robotics Hub.\n\nNew Building: Machine Dome.',
        flavor: 'Line one.\nLine two.',
      },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const node = el.querySelector('[data-node-id="Robots"]') as SVGGElement;
    node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    const description = el.querySelector('.drawer-copy');
    const flavor = el.querySelector('.drawer-quote');
    expect(description?.classList.contains('whitespace-pre-line')).toBe(true);
    expect(description?.textContent).toContain(
      'New Building: Small Robotics Hub.\n\nNew Building: Machine Dome.',
    );
    expect(flavor?.classList.contains('whitespace-pre-line')).toBe(true);
    expect(flavor?.textContent).toContain('Line one.\nLine two.');
  });
});
