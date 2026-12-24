import {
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

  it('humanizes PascalCase and snake_case identifiers', () => {
    expect(humanizeIdentifier('DecommissionProtocol')).toBe(
      'Decommission Protocol',
    );
    expect(humanizeIdentifier('Feeding_The_Future')).toBe(
      'Feeding The Future',
    );
  });

  it('splits bulleted lines cleanly', () => {
    expect(splitRelaunchedLines('• First item\n- Second item\n\nThird')).toEqual(
      ['First item', 'Second item', 'Third'],
    );
    expect(splitRelaunchedLines(null)).toEqual([]);
  });
});
