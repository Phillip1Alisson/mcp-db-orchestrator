import { MySQLDriver } from '@/infrastructure/drivers/MySQLDriver.js';
import { PostgreSQLDriver } from '@/infrastructure/drivers/PostgreSQLDriver.js';

export class DriverFactory {
  constructor(queryValidator) {
    this.queryValidator = queryValidator;
  }

  create(config) {
    if (!config.driver) {
      throw new Error('Driver type must be specified in connection configuration');
    }

    switch (config.driver.toLowerCase()) {
      case 'mysql':
        return new MySQLDriver(config, this.queryValidator);
      case 'postgres':
      case 'postgresql':
        return new PostgreSQLDriver(config, this.queryValidator);
      default:
        throw new Error(`Unsupported database driver: ${config.driver}`);
    }
  }
}
