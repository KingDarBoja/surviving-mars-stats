import {
  formatRelaunchedText,
  humanizeIdentifier,
  resolveRelaunchedIconPath,
  splitRelaunchedLines,
} from './relaunched-text.util';

describe('relaunched-text.util', () => {
  it('resolves UI icon paths and converts .tga to .png while excluding encyclopedia/messages', () => {
    expect(resolveRelaunchedIconPath('UI/Icons/Logos/logo_01.tga')).toBe(
      'relaunched/icons/UI/Icons/Logos/logo_01.png',
    );
    expect(
      resolveRelaunchedIconPath('UI/IconsRemaster/Buildings/dome.png'),
    ).toBe('relaunched/icons/UI/IconsRemaster/Buildings/dome.png');
    expect(
      resolveRelaunchedIconPath('UI/Encyclopedia/AdvancedStirlingGenerator.png'),
    ).toBeNull();
    expect(resolveRelaunchedIconPath('UI/Messages/colonists.png')).toBeNull();
    expect(resolveRelaunchedIconPath(null)).toBeNull();
  });

  it('resolves BuildingTemplate name tags, variables, and strips color markup', () => {
    const buildingsById = new Map([
      [
        'ResearchLab',
        { display_name: 'Research Lab', display_name_pl: 'Research Labs' },
      ],
    ]);

    const result = formatRelaunchedText(
      `<color em><name('BuildingTemplate','ResearchLab','display_name_pl')></color> (<cargo> kg)`,
      { buildingsById, vars: { cargo: 70000 } },
    );
    expect(result).toBe('Research Labs (70000 kg)');
  });

  it('resolves buildinginfo costs, resource tags, and terraforming icon labels', () => {
    const buildingsById = new Map([
      [
        'AtomicBattery',
        {
          display_name: 'Atomic Accumulator',
          construction_cost: { Concrete: 5, Polymers: 5 },
        },
      ],
    ]);

    expect(
      formatRelaunchedText(
        `Atomic Accumulator (<buildinginfo('AtomicBattery')>) - Stores Power.`,
        { buildingsById },
      ),
    ).toBe('Atomic Accumulator (Concrete: 5, Polymers: 5) - Stores Power.');

    expect(
      formatRelaunchedText(
        `Gain <resource(3000,'VegetationTP')> and boost <icon_AtmosphereTP_alt>.`,
      ),
    ).toBe('Gain 3000 Vegetation and boost Atmosphere.');

    expect(humanizeIdentifier('DecommissionProtocol')).toBe(
      'Decommission Protocol',
    );
  });

  it('splits bulleted lines cleanly', () => {
    const lines = splitRelaunchedLines('• First item\n• Second item\n\nThird');
    expect(lines).toEqual(['First item', 'Second item', 'Third']);
  });
});
