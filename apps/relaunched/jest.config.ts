module.exports = {
  displayName: 'relaunched',
  preset: '../../jest.preset.js',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  coverageDirectory: '../../coverage/apps/relaunched',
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
    '^@sms/shared-data$': '<rootDir>/../../libs/shared-data/src/index.ts',
    '^@sms/shared-data/relaunched$':
      '<rootDir>/../../libs/shared-data/src/relaunched/index.ts',
    '^@sms/shared-ui$': '<rootDir>/../../libs/shared-ui/src/index.ts',
    '^@sms/shared-ui/table$': '<rootDir>/../../libs/shared-ui/src/table/index.ts',
    '^@sms/mars-scene$': '<rootDir>/../../libs/mars-scene/src/index.ts',
    '(.*)/csv-worker\\.factory$':
      '<rootDir>/../../libs/shared-data/src/test-mocks/csv-worker.factory.mock.ts',
    '^\\./csv-worker\\.factory$':
      '<rootDir>/../../libs/shared-data/src/test-mocks/csv-worker.factory.mock.ts',
    '(.*)/relaunched-coordinates-worker\\.factory$':
      '<rootDir>/../../libs/shared-data/src/test-mocks/relaunched-coordinates-worker.factory.mock.ts',
    '^\\./relaunched-coordinates-worker\\.factory$':
      '<rootDir>/../../libs/shared-data/src/test-mocks/relaunched-coordinates-worker.factory.mock.ts',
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
