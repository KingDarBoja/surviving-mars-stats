import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  formatRelaunchedText,
  humanizeIdentifier,
  resolveRelaunchedIconPath,
  type RelaunchedBuilding,
  type TechGroup,
  type TechNode,
} from '@sms/shared-data/relaunched';
import {
  IconFrameComponent,
  SearchInputComponent,
  SideDrawerPanelComponent,
  StatusBadgeComponent,
} from '@sms/shared-ui';

type LayoutNode = {
  id: string;
  node: TechNode;
  x: number;
  y: number;
  radius: number;
  isKeystone: boolean;
  iconPath: string | null;
  hexPoints: string;
  innerHexPoints: string;
  label: string;
};

type LayoutEdge = {
  key: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type ClusterLabel = {
  id: string;
  text: string;
  x: number;
  y: number;
};

const WORLD_SCALE = 0.46;

function buildHexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    pts.push(
      `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`,
    );
  }
  return pts.join(' ');
}

@Component({
  standalone: true,
  selector: 'sms-tech-tree-graph',
  imports: [
    MatButtonModule,
    MatIconModule,
    IconFrameComponent,
    SearchInputComponent,
    SideDrawerPanelComponent,
    StatusBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tech-stage sms-hud-panel">
      <!-- Top-Left In-Game Counter HUD -->
      <div class="hud-top-left" aria-live="polite">
        <span class="hud-title">TECH POINTS</span>
        <span class="hud-counter sms-telemetry-value">{{ wishlistIds().length }}</span>
        <svg class="atom-icon" viewBox="0 0 24 24" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.5" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" fill="none" stroke="currentColor" stroke-width="1.5" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" fill="none" stroke="currentColor" stroke-width="1.5" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      </div>

      <!-- Top-Right Zoom Controls -->
      <div class="hud-top-right">
        <button type="button" class="zoom-btn" aria-label="Zoom in" (click)="zoomBy(1.2)">+</button>
        <button type="button" class="zoom-btn" aria-label="Zoom out" (click)="zoomBy(0.82)">−</button>
        <button type="button" class="zoom-btn zoom-fit" (click)="resetView()">FIT</button>
      </div>

      <!-- Interactive Cosmic SVG Canvas -->
      <svg
        class="graph-svg"
        [attr.viewBox]="viewBox()"
        (wheel)="onWheel($event)"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp()"
        (pointerleave)="onPointerUp()"
      >
        <defs>
          @for (item of layout().nodes; track item.id) {
            <clipPath [attr.id]="'hex-clip-' + item.id">
              <polygon [attr.points]="item.innerHexPoints" />
            </clipPath>
          }
        </defs>

        <g [attr.transform]="transformAttr()">
          <!-- Connection Edges -->
          @for (edge of layout().edges; track edge.key) {
            <line
              [attr.x1]="edge.x1"
              [attr.y1]="edge.y1"
              [attr.x2]="edge.x2"
              [attr.y2]="edge.y2"
              class="tech-edge"
              [class.edge-active]="isEdgeActive(edge)"
              [class.edge-prereq]="isEdgePrereq(edge)"
              [class.edge-unlock]="isEdgeUnlock(edge)"
            />
          }

          <!-- Cluster Centroid Labels -->
          @for (cl of layout().clusters; track cl.id) {
            <text
              [attr.x]="cl.x"
              [attr.y]="cl.y"
              class="cluster-label"
              text-anchor="middle"
            >
              {{ cl.text }}
            </text>
          }

          <!-- Hexagonal Tech Nodes -->
          @for (item of layout().nodes; track item.id) {
            @let wishIdx = wishlistIndex(item.id);
            <g
              class="tech-node"
              [attr.data-node-id]="item.id"
              [class.node-keystone]="item.isKeystone"
              [class.node-selected]="selectedNode()?.id === item.id"
              [class.node-wishlisted]="wishIdx > 0"
              [class.node-match]="searchMatchIds().has(item.id)"
              [class.node-dimmed]="searchQuery().trim().length > 0 && !searchMatchIds().has(item.id)"
              role="button"
              tabindex="0"
              [attr.aria-label]="item.label"
              (click)="onNodeClick(item, $event)"
              (keydown.enter)="onNodeClick(item, $event)"
              (mouseenter)="hoveredNodeId.set(item.id)"
              (mouseleave)="hoveredNodeId.set(null)"
            >
              <polygon [attr.points]="item.hexPoints" class="hex-outer" />
              <polygon [attr.points]="item.innerHexPoints" class="hex-inner" />

              @if (item.iconPath) {
                <image
                  [attr.href]="item.iconPath"
                  [attr.x]="item.x - item.radius * 0.85"
                  [attr.y]="item.y - item.radius * 0.85"
                  [attr.width]="item.radius * 1.7"
                  [attr.height]="item.radius * 1.7"
                  preserveAspectRatio="xMidYMid slice"
                  [attr.clip-path]="'url(#hex-clip-' + item.id + ')'"
                />
              }

              @if (item.isKeystone) {
                <text
                  [attr.x]="item.x"
                  [attr.y]="item.y + item.radius + 16"
                  class="keystone-label"
                  text-anchor="middle"
                >
                  {{ item.label }}
                </text>
              }

              @if (wishIdx > 0) {
                <g [attr.transform]="'translate(' + (item.x + item.radius * 0.72) + ',' + (item.y - item.radius * 0.72) + ')'">
                  <polygon
                    points="0,-11 9.5,-5.5 9.5,5.5 0,11 -9.5,5.5 -9.5,-5.5"
                    class="wishlist-badge-bg"
                  />
                  <text y="4" text-anchor="middle" class="wishlist-badge-text">
                    {{ wishIdx }}
                  </text>
                </g>
              }
            </g>
          }
        </g>
      </svg>

      <!-- Bottom Search Overlay -->
      @if (searchOpen()) {
        <div class="search-overlay sms-hud-panel p-2.5 flex flex-col gap-2">
          <sms-search-input
            [query]="searchQuery()"
            placeholder="Search technologies..."
            [resultCount]="searchResults().length"
            (queryChange)="searchQuery.set($event)"
          />
          @if (searchQuery().trim().length > 0 && searchResults().length > 0) {
            <div class="search-results flex flex-col gap-1">
              @for (res of searchResults().slice(0, 8); track res.id) {
                <button
                  type="button"
                  class="search-result-btn"
                  (click)="focusNode(res.id)"
                >
                  <span class="truncate">{{ res.display_name || res.id }}</span>
                  <span class="result-field">{{ res.field }}</span>
                </button>
              }
            </div>
          }
        </div>
      }

      <!-- Bottom In-Game Action HUD Bar -->
      <div class="hud-bottom-bar">
        <button type="button" class="hud-action-btn" (click)="resetView()">
          RESET VIEW
        </button>
        <button
          type="button"
          class="hud-action-btn"
          [disabled]="wishlistHistory().length === 0"
          (click)="undoWishlist()"
        >
          UNDO
        </button>
        <button
          type="button"
          class="hud-action-btn"
          [disabled]="wishlistIds().length === 0"
          (click)="clearWishlist()"
        >
          CLEAR WISHLIST ({{ wishlistIds().length }})
        </button>
        <button
          type="button"
          class="hud-action-btn"
          (click)="specialOpen.set(true)"
        >
          SPECIAL ({{ specialNodes().length }})
        </button>
        <button
          type="button"
          class="hud-action-btn"
          [class.hud-action-btn--active]="searchOpen()"
          (click)="searchOpen.set(!searchOpen())"
        >
          SEARCH
        </button>
      </div>
    </div>

    <!-- Selected Tech Node Inspector -->
    <sms-side-drawer-panel
      [open]="selectedNode() !== null"
      [title]="selectedNode()?.display_name || selectedNode()?.id || ''"
      [badge]="selectedNode()?.field || null"
      (closed)="selectedNode.set(null)"
    >
      @if (selectedNode(); as node) {
        <div class="flex items-start gap-3">
          <sms-icon-frame
            [src]="resolveIcon(node.icon)"
            [alt]="node.display_name || node.id"
            fallbackIcon="science"
            shape="hex"
            size="lg"
          />
          <div class="flex flex-col gap-1.5 flex-1 min-w-0">
            <div class="flex flex-wrap gap-1.5">
              <sms-status-badge [label]="node.group" tone="cyan" />
              <sms-status-badge [label]="node.source_dlc" tone="muted" />
              @if (node.is_breakthrough) {
                <sms-status-badge label="BREAKTHROUGH" tone="gold" />
              }
            </div>
            <button
              mat-stroked-button
              type="button"
              (click)="toggleWishlist(node.id)"
            >
              <mat-icon>{{ wishlistIndex(node.id) > 0 ? 'bookmark_remove' : 'bookmark_add' }}</mat-icon>
              <span>{{ wishlistIndex(node.id) > 0 ? 'Remove from Wishlist' : 'Add to Wishlist' }}</span>
            </button>
          </div>
        </div>

        @if (node.description) {
          <p class="m-0 text-sm leading-relaxed drawer-copy">
            {{ formatNodeText(node, node.description) }}
          </p>
        }

        @if (node.flavor) {
          <blockquote class="m-0 pl-3 text-xs italic drawer-quote">
            {{ formatNodeText(node, node.flavor) }}
          </blockquote>
        }

        @if (node.prerequisites.length > 0) {
          <div class="flex flex-col gap-1.5">
            <h4 class="drawer-section-title m-0">Prerequisites / Links</h4>
            <div class="flex flex-wrap gap-1.5">
              @for (id of node.prerequisites; track id) {
                <button type="button" class="link-chip" (click)="focusNode(id)">
                  {{ getNodeName(id) }}
                </button>
              }
            </div>
          </div>
        }

        @if (node.unlocks_nodes.length > 0) {
          <div class="flex flex-col gap-1.5">
            <h4 class="drawer-section-title m-0">Unlocks Technologies</h4>
            <div class="flex flex-wrap gap-1.5">
              @for (id of node.unlocks_nodes; track id) {
                <button type="button" class="link-chip link-chip--gold" (click)="focusNode(id)">
                  {{ getNodeName(id) }}
                </button>
              }
            </div>
          </div>
        }

        @if (node.unlocked_buildings.length > 0) {
          <div class="flex flex-col gap-1.5">
            <h4 class="drawer-section-title m-0">Unlocked Buildings</h4>
            <div class="flex flex-wrap gap-1.5">
              @for (bId of node.unlocked_buildings; track bId) {
                <sms-status-badge [label]="getBuildingName(bId)" tone="cyan" />
              }
            </div>
          </div>
        }
      }
    </sms-side-drawer-panel>

    <!-- Special / Breakthroughs Drawer -->
    <sms-side-drawer-panel
      [open]="specialOpen()"
      title="Special & Breakthroughs"
      [badge]="specialNodes().length + ' TECHS'"
      (closed)="specialOpen.set(false)"
    >
      <sms-search-input
        [query]="specialSearch()"
        placeholder="Filter breakthroughs & mysteries..."
        [resultCount]="filteredSpecialNodes().length"
        (queryChange)="specialSearch.set($event)"
      />
      <div class="flex flex-col gap-2">
        @for (bt of filteredSpecialNodes(); track bt.id) {
          <button
            type="button"
            class="special-row"
            (click)="selectSpecialNode(bt)"
          >
            <sms-icon-frame
              [src]="resolveIcon(bt.icon)"
              [alt]="bt.display_name || bt.id"
              fallbackIcon="auto_awesome"
              shape="hex"
              size="sm"
            />
            <div class="flex-1 min-w-0 text-left">
              <div class="text-sm font-bold truncate">
                {{ bt.display_name || bt.id }}
              </div>
              <div class="text-xs opacity-75 line-clamp-2">
                {{ formatText(bt.short_description || bt.description) }}
              </div>
            </div>
          </button>
        }
      </div>
    </sms-side-drawer-panel>
  `,
  styles: [
    `
      .tech-stage { position: relative; width: 100%; height: min(74dvh, 720px); min-height: 520px; overflow: hidden; background: radial-gradient(circle at 22% 28%, rgba(88, 66, 138, .34), transparent 42%), radial-gradient(circle at 76% 65%, rgba(44, 108, 168, .32), transparent 45%), linear-gradient(135deg, #070d1a, #0d1629 48%, #091321); }
      .graph-svg { width: 100%; height: 100%; display: block; cursor: grab; user-select: none; touch-action: none; &:active { cursor: grabbing; } }
      .hud-top-left { position: absolute; top: 12px; left: 12px; z-index: 10; display: inline-flex; align-items: center; gap: 12px; padding: 8px 16px; background: rgba(10, 20, 38, .85); border: 1px solid rgba(125, 180, 204, .45); border-left: 3px solid var(--sms-accent-cyan); font-family: var(--sms-font-display); }
      .hud-title { font-size: .95rem; font-weight: 700; letter-spacing: .1em; color: #eaf2fb; }
      .hud-counter { font-size: 1.35rem; font-weight: 700; color: #f0b443; }
      .atom-icon { width: 24px; height: 24px; color: #e4a3d4; }
      .hud-top-right { position: absolute; top: 12px; right: 12px; z-index: 10; display: inline-flex; gap: 4px; }
      .zoom-btn { height: 34px; min-width: 34px; padding: 0 10px; cursor: pointer; border: 1px solid rgba(125, 180, 204, .45); background: rgba(10, 20, 38, .85); color: #eaf2fb; font: 700 .85rem var(--sms-font-display); &:hover { border-color: var(--sms-accent-gold); color: var(--sms-accent-gold); } }
      .hud-bottom-bar { position: absolute; inset: auto 0 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 4px; padding: 8px 14px; background: linear-gradient(90deg, rgba(8, 16, 30, .94), rgba(8, 16, 30, .65)); border-top: 1px solid rgba(125, 180, 204, .35); }
      .hud-action-btn { padding: 6px 14px; cursor: pointer; border: 1px solid transparent; background: transparent; color: #eaf2fb; font: 700 .85rem var(--sms-font-display); letter-spacing: .08em; &:hover:not(:disabled) { border-color: var(--sms-accent-cyan); background: rgba(76, 201, 240, .14); } &:disabled { opacity: .38; cursor: not-allowed; } }
      .hud-action-btn--active { border-color: var(--sms-accent-gold); color: var(--sms-accent-gold); }
      .search-overlay { position: absolute; bottom: 52px; left: 14px; z-index: 15; width: min(360px, calc(100% - 28px)); }
      .search-results { max-height: 220px; overflow-y: auto; }
      .search-result-btn, .special-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 6px 8px; border: 1px solid var(--sms-border); background: var(--sms-bg-surface-elevated); color: var(--sms-text-primary); font-size: .8rem; cursor: pointer; &:hover { border-color: var(--sms-accent-gold); } }
      .result-field, .drawer-section-title { font: 700 .72rem var(--sms-font-display); letter-spacing: .08em; color: var(--sms-accent-cyan); text-transform: uppercase; }
      .tech-edge { stroke: rgba(105, 165, 224, .55); stroke-width: 1.6; }
      .edge-active { stroke: rgba(125, 180, 204, .9); stroke-width: 2.6; }
      .edge-prereq { stroke: #4cc9f0; stroke-width: 3; }
      .edge-unlock { stroke: #f0b443; stroke-width: 3; }
      .cluster-label { fill: rgba(180, 210, 240, .48); font: 700 20px 'Rajdhani', sans-serif; letter-spacing: .1em; text-transform: uppercase; pointer-events: none; }
      .tech-node { cursor: pointer; transition: opacity 160ms ease; .hex-outer { fill: #0f203a; stroke: #4a89c7; stroke-width: 2; } .hex-inner { fill: #152b4c; stroke: rgba(180, 220, 255, .25); stroke-width: 1; } &:hover .hex-outer, &.node-selected .hex-outer { stroke: #f0b443; stroke-width: 3.2; } }
      .node-keystone .hex-outer { stroke: #7ec8ff; stroke-width: 2.8; }
      .node-wishlisted .hex-outer { stroke: #4cc9f0; stroke-width: 3; }
      .node-match .hex-outer { stroke: #f0b443; stroke-width: 3.5; }
      .node-dimmed { opacity: .22; }
      .keystone-label, .wishlist-badge-text { fill: #d8ebff; font: 700 17px 'Rajdhani', sans-serif; letter-spacing: .1em; text-transform: uppercase; pointer-events: none; }
      .wishlist-badge-bg { fill: #0b2239; stroke: #4cc9f0; stroke-width: 1.8; }
      .wishlist-badge-text { fill: #f0b443; font-size: 11px; letter-spacing: 0; }
      .drawer-quote { border-left: 2px solid var(--sms-accent-gold); opacity: .82; }
      .link-chip { padding: 3px 8px; cursor: pointer; border: 1px solid var(--sms-border-strong); background: var(--sms-bg-surface-elevated); color: var(--sms-text-primary); font-size: .75rem; &:hover { border-color: var(--sms-accent-cyan); } }
      .link-chip--gold { border-color: var(--sms-accent-gold); color: var(--sms-accent-gold); }
    `,
  ],
})
export class TechTreeGraphComponent {
  readonly nodes = input.required<readonly TechNode[]>();
  readonly breakthroughs = input<readonly TechNode[]>([]);
  readonly groups = input<readonly TechGroup[]>([]);
  readonly buildingsById = input<ReadonlyMap<string, RelaunchedBuilding>>(
    new Map(),
  );

  protected readonly viewBox = signal('0 0 1600 900');
  protected readonly panX = signal(0);
  protected readonly panY = signal(0);
  protected readonly zoom = signal(0.6);

  protected readonly hoveredNodeId = signal<string | null>(null);
  protected readonly selectedNode = signal<TechNode | null>(null);
  protected readonly wishlistIds = signal<string[]>([]);
  protected readonly wishlistHistory = signal<string[][]>([]);

  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly specialOpen = signal(false);
  protected readonly specialSearch = signal('');

  private dragging = false;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  protected readonly transformAttr = computed(
    () => `translate(${this.panX()} ${this.panY()}) scale(${this.zoom()})`,
  );

  protected readonly layout = computed(() => {
    const rawNodes = this.nodes().filter((n) => {
      if (!n.map_pos || n.field === 'Special' || n.is_breakthrough) {
        return false;
      }
      // Exclude empty unlinked stubs exported from the game data (e.g., DecommissionProtocol)
      const isEmptyStub =
        !n.display_name &&
        !n.description &&
        !n.icon &&
        n.prerequisites.length === 0 &&
        n.unlocks_nodes.length === 0;
      return !isEmptyStub;
    });
    const groupLookup = new Map(this.groups().map((g) => [g.id, g]));

    const layoutNodes: LayoutNode[] = rawNodes.map((node) => {
      const x = (node.map_pos?.x ?? 0) * WORLD_SCALE;
      const y = (node.map_pos?.y ?? 0) * WORLD_SCALE;
      const isKeystone = !node.can_be_researched || node.id === 'LandOnMars';
      const radius = isKeystone ? 28 : 18;
      return {
        id: node.id,
        node,
        x,
        y,
        radius,
        isKeystone,
        iconPath: resolveRelaunchedIconPath(node.icon),
        hexPoints: buildHexPoints(x, y, radius),
        innerHexPoints: buildHexPoints(x, y, radius - 4),
        label: node.display_name || humanizeIdentifier(node.id),
      };
    });

    const nodeById = new Map(layoutNodes.map((n) => [n.id, n]));
    const edgeSet = new Set<string>();
    const edges: LayoutEdge[] = [];

    for (const item of layoutNodes) {
      for (const preId of item.node.prerequisites) {
        const pre = nodeById.get(preId);
        if (!pre) {
          continue;
        }
        const key = preId < item.id ? `${preId}::${item.id}` : `${item.id}::${preId}`;
        if (edgeSet.has(key)) {
          continue;
        }
        edgeSet.add(key);
        edges.push({
          key,
          fromId: preId,
          toId: item.id,
          x1: pre.x,
          y1: pre.y,
          x2: item.x,
          y2: item.y,
        });
      }
    }

    const clusterBuckets = new Map<string, { sumX: number; sumY: number; count: number }>();
    for (const item of layoutNodes) {
      const gid = item.node.group;
      const bucket = clusterBuckets.get(gid) ?? { sumX: 0, sumY: 0, count: 0 };
      bucket.sumX += item.x;
      bucket.sumY += item.y;
      bucket.count++;
      clusterBuckets.set(gid, bucket);
    }

    const clusters: ClusterLabel[] = [];
    for (const [gid, bucket] of clusterBuckets.entries()) {
      const groupMeta = groupLookup.get(gid);
      if (!groupMeta?.display_name || bucket.count < 2) {
        continue;
      }
      clusters.push({
        id: gid,
        text: groupMeta.display_name,
        x: bucket.sumX / bucket.count,
        y: bucket.sumY / bucket.count + 72,
      });
    }

    const connectedNodes = layoutNodes.filter(
      (n) =>
        n.node.prerequisites.length > 0 || n.node.unlocks_nodes.length > 0,
    );
    const boundsNodes = connectedNodes.length ? connectedNodes : layoutNodes;

    const minX = boundsNodes.length
      ? Math.min(...boundsNodes.map((n) => n.x))
      : 0;
    const maxX = boundsNodes.length
      ? Math.max(...boundsNodes.map((n) => n.x))
      : 1600;
    const minY = boundsNodes.length
      ? Math.min(...boundsNodes.map((n) => n.y))
      : 0;
    const maxY = boundsNodes.length
      ? Math.max(...boundsNodes.map((n) => n.y))
      : 900;

    return {
      nodes: layoutNodes,
      nodeById,
      edges,
      clusters,
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2,
      width: Math.max(200, maxX - minX + 260),
      height: Math.max(200, maxY - minY + 260),
    };
  });

  protected readonly specialNodes = computed(() => {
    const mysteries = this.nodes().filter((n) => n.field === 'Special');
    return [...this.breakthroughs(), ...mysteries];
  });

  protected readonly filteredSpecialNodes = computed(() => {
    const q = this.specialSearch().trim().toLowerCase();
    const list = this.specialNodes();
    if (!q) {
      return list;
    }
    return list.filter(
      (n) =>
        (n.display_name ?? '').toLowerCase().includes(q) ||
        (n.description ?? '').toLowerCase().includes(q) ||
        n.id.toLowerCase().includes(q),
    );
  });

  protected readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) {
      return [];
    }
    return this.layout()
      .nodes.map((n) => n.node)
      .filter(
        (n) =>
          (n.display_name ?? '').toLowerCase().includes(q) ||
          n.id.toLowerCase().includes(q) ||
          n.field.toLowerCase().includes(q) ||
          (n.description ?? '').toLowerCase().includes(q),
      );
  });

  protected readonly searchMatchIds = computed(
    () => new Set(this.searchResults().map((n) => n.id)),
  );

  constructor() {
    queueMicrotask(() => this.resetView());
  }

  protected resetView(): void {
    const l = this.layout();
    const fitZoom = Math.min(1600 / l.width, 820 / l.height, 1.15);
    this.zoom.set(Math.max(0.18, Number(fitZoom.toFixed(3))));
    this.panX.set(800 - l.centerX * this.zoom());
    this.panY.set(420 - l.centerY * this.zoom());
  }

  protected zoomBy(factor: number): void {
    const prev = this.zoom();
    const next = Math.min(2.5, Math.max(0.18, prev * factor));
    const ratio = next / prev;
    this.panX.set(800 - (800 - this.panX()) * ratio);
    this.panY.set(420 - (420 - this.panY()) * ratio);
    this.zoom.set(next);
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    this.zoomBy(event.deltaY < 0 ? 1.12 : 0.89);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.dragging = true;
    this.dragMoved = false;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragging) {
      return;
    }
    const dx = event.clientX - this.lastPointerX;
    const dy = event.clientY - this.lastPointerY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      this.dragMoved = true;
    }
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.panX.update((v) => v + dx * 1.4);
    this.panY.update((v) => v + dy * 1.4);
  }

  protected onPointerUp(): void {
    this.dragging = false;
  }

  protected onNodeClick(item: LayoutNode, event: Event): void {
    event.stopPropagation();
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }
    this.selectedNode.set(item.node);
  }

  protected focusNode(id: string): void {
    const item = this.layout().nodeById.get(id);
    if (!item) {
      return;
    }
    const targetZoom = Math.max(this.zoom(), 1.15);
    this.zoom.set(targetZoom);
    this.panX.set(800 - item.x * targetZoom);
    this.panY.set(420 - item.y * targetZoom);
    this.selectedNode.set(item.node);
  }

  protected selectSpecialNode(node: TechNode): void {
    this.specialOpen.set(false);
    this.selectedNode.set(node);
  }

  protected wishlistIndex(id: string): number {
    return this.wishlistIds().indexOf(id) + 1;
  }

  protected toggleWishlist(id: string): void {
    const current = this.wishlistIds();
    this.wishlistHistory.update((h) => [...h, current]);
    if (current.includes(id)) {
      this.wishlistIds.set(current.filter((item) => item !== id));
    } else {
      this.wishlistIds.set([...current, id]);
    }
  }

  protected undoWishlist(): void {
    const hist = this.wishlistHistory();
    if (hist.length === 0) {
      return;
    }
    this.wishlistIds.set(hist[hist.length - 1]);
    this.wishlistHistory.set(hist.slice(0, -1));
  }

  protected clearWishlist(): void {
    if (this.wishlistIds().length === 0) {
      return;
    }
    this.wishlistHistory.update((h) => [...h, this.wishlistIds()]);
    this.wishlistIds.set([]);
  }

  protected isEdgeActive(edge: LayoutEdge): boolean {
    const active = this.hoveredNodeId() ?? this.selectedNode()?.id;
    return Boolean(active && (edge.fromId === active || edge.toId === active));
  }

  protected isEdgePrereq(edge: LayoutEdge): boolean {
    const active = this.hoveredNodeId() ?? this.selectedNode()?.id;
    return Boolean(active && edge.toId === active);
  }

  protected isEdgeUnlock(edge: LayoutEdge): boolean {
    const active = this.hoveredNodeId() ?? this.selectedNode()?.id;
    return Boolean(active && edge.fromId === active);
  }

  protected resolveIcon(path: string | null): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text, { buildingsById: this.buildingsById() });
  }

  protected formatNodeText(
    node: TechNode,
    text: string | null | undefined,
  ): string {
    const vars: Record<string, string | number> = {};
    for (const p of node.parameters) {
      vars[p.name] = p.value;
    }
    return formatRelaunchedText(text, {
      buildingsById: this.buildingsById(),
      vars,
    });
  }

  protected getNodeName(id: string): string {
    return (
      this.layout().nodeById.get(id)?.label ??
      this.specialNodes().find((n) => n.id === id)?.display_name ??
      id
    );
  }

  protected getBuildingName(id: string): string {
    return this.buildingsById().get(id)?.display_name ?? id;
  }
}
