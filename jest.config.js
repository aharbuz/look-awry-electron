/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.tsx?$': ['@swc/jest'],
  },
  collectCoverageFrom: [
    'src/core/**/*.ts',
    '!src/core/__tests__/**',
    '!src/core/index.ts',
  ],
};
