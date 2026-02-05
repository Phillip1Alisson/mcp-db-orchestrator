import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { QueryValidator } from '@/domain/services/QueryValidator.js';

const mockMySQLDriver = jest.fn();
const mockPostgreSQLDriver = jest.fn();

jest.unstable_mockModule('@/infrastructure/drivers/MySQLDriver.js', () => ({
  MySQLDriver: mockMySQLDriver,
}));

jest.unstable_mockModule('@/infrastructure/drivers/PostgreSQLDriver.js', () => ({
  PostgreSQLDriver: mockPostgreSQLDriver,
}));

const { DriverFactory } = await import('@/factories/DriverFactory.js');
const { MySQLDriver } = await import('@/infrastructure/drivers/MySQLDriver.js');
const { PostgreSQLDriver } = await import('@/infrastructure/drivers/PostgreSQLDriver.js');

describe('DriverFactory', () => {
  let factory;
  let queryValidator;

  beforeEach(() => {
    queryValidator = new QueryValidator();
    factory = new DriverFactory(queryValidator);
  });

  describe('create', () => {
    it('should create MySQL driver for mysql driver type', () => {
      const config = {
        driver: 'mysql',
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
      };

      factory.create(config);

      expect(mockMySQLDriver).toHaveBeenCalledWith(config, queryValidator);
    });

    it('should create PostgreSQL driver for postgres driver type', () => {
      const config = {
        driver: 'postgres',
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
      };

      factory.create(config);

      expect(mockPostgreSQLDriver).toHaveBeenCalledWith(config, queryValidator);
    });

    it('should throw error for unsupported driver type', () => {
      const config = {
        driver: 'oracle',
        host: 'localhost',
        port: 1521,
        user: 'test_user',
        password: 'test_pass',
      };

      expect(() => factory.create(config)).toThrow(
        'Unsupported database driver: oracle'
      );
    });

    it('should throw error when driver is not specified', () => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
      };

      expect(() => factory.create(config)).toThrow(
        'Driver type must be specified in connection configuration'
      );
    });
  });
});
