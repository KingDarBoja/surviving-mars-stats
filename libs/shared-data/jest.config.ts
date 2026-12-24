module.exports = {
  displayName: 'shared-data',
  preset: '../../jest.preset.js',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  coverageDirectory: '../../coverage/libs/shared-data',
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
  moduleNameMapper: {
    '^@sms/shared-data/relaunched$': '<rootDir>/src/relaunched/index.ts',
    '(.*)/csv-worker\\.factory$':
      '<rootDir>/src/test-mocks/csv-worker.factory.mock.ts',
    '^\\./csv-worker\\.factory$':
      '<rootDir>/src/test-mocks/csv-worker.factory.mock.ts',
    '(.*)/relaunched-coordinates-worker\\.factory$':
      '<rootDir>/src/test-mocks/relaunched-coordinates-worker.factory.mock.ts',
    '^\\./relaunched-coordinates-worker\\.factory$':
      '<rootDir>/src/test-mocks/relaunched-coordinates-worker.factory.mock.ts',
  },
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.[jt]s?(x)',
    '<rootDir>/src/**/*(*.)@(spec|test).[jt]s?(x)',
  ],
};
