module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/test/**/*.test.ts'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: { target: 'ES2022', module: 'CommonJS', experimentalDecorators: true,
        emitDecoratorMetadata: true, esModuleInterop: true, skipLibCheck: true },
    }],
  },
};
