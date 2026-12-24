module.exports = {
  displayName: 'shared-ui',
  preset: '../../jest.preset.js',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  coverageDirectory: '../../coverage/libs/shared-ui',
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
    '^@sms/shared-data$': '<rootDir>/../shared-data/src/index.ts',
    '^@sms/shared-data/relaunched$':
      '<rootDir>/../shared-data/src/relaunched/index.ts',
    '^@sms/shared-ui/table$': '<rootDir>/src/table/index.ts',
    '(.*)/csv-worker\\.factory$':
      '<rootDir>/../shared-data/src/test-mocks/csv-worker.factory.mock.ts',
    '^\\./csv-worker\\.factory$':
      '<rootDir>/../shared-data/src/test-mocks/csv-worker.factory.mock.ts',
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
