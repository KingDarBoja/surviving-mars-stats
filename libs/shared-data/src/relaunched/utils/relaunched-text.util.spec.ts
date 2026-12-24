import {
  formatRelaunchedText,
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

  it('splits bulleted lines cleanly', () => {
    const lines = splitRelaunchedLines('• First item\n• Second item\n\nThird');
    expect(lines).toEqual(['First item', 'Second item', 'Third']);
  });
});
