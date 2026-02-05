import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default {
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': resolve(__dirname, 'src/$1'),
    '^@tests/(.*)$': resolve(__dirname, 'tests/$1'),
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {},
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  collectCoverageFrom: ['src/**/*.js', '!src/index.js'],
};
