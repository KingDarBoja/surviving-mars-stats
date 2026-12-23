import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import type { ICellRendererAngularComp } from 'ag-grid-angular';
import type { ICellRendererParams } from 'ag-grid-community';

import { IconStatComponent } from '../../ui/atoms';

export enum GameIcons {
  DUST_DEVIL = 'DUST_DEVIL',
  METEOR_SHOWER = 'METEOR_SHOWER',
  DUST_STORM = 'DUST_STORM',
  COLD_WAVE = 'COLD_WAVE',
  RES_WATER = 'RES_WATER',
  RES_CONCRETE = 'RES_CONCRETE',
  RES_METAL = 'RES_METAL',
  RES_RARE_METAL = 'RES_RARE_METAL',
}

const GameAssetIcons: Record<GameIcons, { desc: string; url: string }> = {
  [GameIcons.DUST_DEVIL]: {
    desc: 'dust devil',
    url: './icons/disasters/dust_devil.png',
  },
  [GameIcons.METEOR_SHOWER]: {
    desc: 'meteor shower',
    url: './icons/disasters/meteor_storm.png',
  },
  [GameIcons.DUST_STORM]: {
    desc: 'dust storm',
    url: './icons/disasters/dust_storm.png',
  },
  [GameIcons.COLD_WAVE]: {
    desc: 'cold wave',
    url: './icons/disasters/cold_wave.png',
  },
  [GameIcons.RES_WATER]: {
    desc: 'Water',
    url: './icons/resources/deposit_decal_water.png',
  },
  [GameIcons.RES_CONCRETE]: {
    desc: 'Concrete',
    url: './icons/resources/deposit_decal_concrete.png',
  },
  [GameIcons.RES_METAL]: {
    desc: 'Metals',
    url: './icons/resources/deposit_decal_metals.png',
  },
  [GameIcons.RES_RARE_METAL]: {
    desc: 'Rare Metals',
    url: './icons/resources/deposit_decal_rare_metals.png',
  },
};

@Component({
  selector: 'sms-resource-icon-renderer',
  imports: [IconStatComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <sms-icon-stat [iconUrl]="icon().url" [alt]="icon().desc" [value]="value()" />
  `,
})
export class ResourceIconRenderer implements ICellRendererAngularComp {
  value = signal<number | null>(null);
  icon = signal({ url: '', desc: '' });

  agInit(params: ICellRendererParams): void {
    this.refresh(params);
  }

  refresh(params: ICellRendererParams): boolean {
    this.value.set(params.value);
    const iconName = params.colDef?.context?.iconName as GameIcons | undefined;
    if (iconName && iconName in GameAssetIcons) {
      this.icon.set(GameAssetIcons[iconName]);
    }
    return true;
  }
}
