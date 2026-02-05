import { IDatabaseDriver } from '@/domain/interfaces/IDatabaseDriver.js';

export class DatabaseDriver extends IDatabaseDriver {
  constructor(pool, queryValidator) {
    super();
    this.pool = pool;
    this.queryValidator = queryValidator;
  }

  async executeSelect(query) {
    this.queryValidator.validateReadOnly(query);
    return this._executeQuery(query);
  }

  async _executeQuery(query) {
    throw new Error('_executeQuery() must be implemented by subclass');
  }

  async close() {
    if (this.pool && typeof this.pool.end === 'function') {
      await this.pool.end();
    }
  }
}
