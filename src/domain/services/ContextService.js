import { IContextManager } from '@/domain/interfaces/IContextManager.js';
import { Context } from '@/domain/entities/Context.js';
import { ContextValidationError } from '@/domain/errors/ContextValidationError.js';

export class ContextService extends IContextManager {
  constructor() {
    super();
    this.context = new Context();
  }

  setProject(projectName) {
    this.context = new Context({ project: projectName });
  }

  setEnvironment(environmentName) {
    if (!this.context.hasProject()) {
      throw new ContextValidationError(
        'Cannot set environment: project must be set first'
      );
    }

    this.context = new Context({
      project: this.context.project,
      environment: environmentName,
    });
  }

  setConnection(connectionName) {
    if (!this.context.hasProject()) {
      throw new ContextValidationError(
        'Cannot set connection: project must be set first'
      );
    }

    if (!this.context.hasEnvironment()) {
      throw new ContextValidationError(
        'Cannot set connection: environment must be set first'
      );
    }

    this.context = new Context({
      project: this.context.project,
      environment: this.context.environment,
      connection: connectionName,
    });
  }

  useDatabase(databaseName) {
    if (!this.context.hasProject()) {
      throw new ContextValidationError(
        'Cannot use database: project must be set first'
      );
    }

    if (!this.context.hasEnvironment()) {
      throw new ContextValidationError(
        'Cannot use database: environment must be set first'
      );
    }

    if (!this.context.hasConnection()) {
      throw new ContextValidationError(
        'Cannot use database: connection must be set first'
      );
    }

    this.context = this.context.withDatabase(databaseName);
  }

  getContext() {
    return new Context(this.context.toJSON());
  }

  validate(requiredFields) {
    if (!this.context.hasRequiredFields(requiredFields)) {
      const missing = requiredFields.filter((field) => {
        switch (field) {
          case 'project':
            return !this.context.hasProject();
          case 'environment':
            return !this.context.hasEnvironment();
          case 'connection':
            return !this.context.hasConnection();
          case 'database':
            return !this.context.hasDatabase();
          default:
            return true;
        }
      });

      throw new ContextValidationError(
        `Missing required context fields: ${missing.join(', ')}`
      );
    }

    return true;
  }
}
