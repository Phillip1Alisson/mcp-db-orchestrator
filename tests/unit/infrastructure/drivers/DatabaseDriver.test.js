import { describe, it, expect, beforeEach } from '@jest/globals';
import { DatabaseDriver } from '@/infrastructure/drivers/DatabaseDriver.js';
import { QueryValidator } from '@/domain/services/QueryValidator.js';
import { QueryExecutionError } from '@/domain/errors/QueryExecutionError.js';

class ConcreteDriver extends DatabaseDriver {
  async _executeQuery(query) {
    return [{ id: 1, name: 'test' }];
  }
}

describe('DatabaseDriver', () => {
  let driver;
  let mockPool;
  let queryValidator;

  beforeEach(() => {
    mockPool = {};
    queryValidator = new QueryValidator();
    driver = new ConcreteDriver(mockPool, queryValidator);
  });

  describe('executeSelect', () => {
    it('should execute valid SELECT query', async () => {
      const result = await driver.executeSelect('SELECT * FROM users');
      expect(result).toEqual([{ id: 1, name: 'test' }]);
    });

    it('should throw error for non-SELECT query', async () => {
      await expect(driver.executeSelect('INSERT INTO users VALUES (1)')).rejects.toThrow(
        QueryExecutionError
      );
    });
  });

  describe('close', () => {
    it('should close pool if end method exists', async () => {
      let closed = false;
      mockPool.end = async () => {
        closed = true;
      };

      await driver.close();
      expect(closed).toBe(true);
    });

    it('should not throw if pool has no end method', async () => {
      const poolWithoutEnd = {};
      const driverWithoutEnd = new ConcreteDriver(poolWithoutEnd, queryValidator);
      await expect(driverWithoutEnd.close()).resolves.not.toThrow();
    });
  });
});
