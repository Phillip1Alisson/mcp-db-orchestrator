export class Context {
  constructor({ project = null, environment = null, connection = null, database = null } = {}) {
    this.project = project;
    this.environment = environment;
    this.connection = connection;
    this.database = database;
  }

  hasProject() {
    return this.project !== null;
  }

  hasEnvironment() {
    return this.environment !== null;
  }

  hasConnection() {
    return this.connection !== null;
  }

  hasDatabase() {
    return this.database !== null;
  }

  hasRequiredFields(requiredFields) {
    return requiredFields.every((field) => {
      switch (field) {
        case 'project':
          return this.hasProject();
        case 'environment':
          return this.hasEnvironment();
        case 'connection':
          return this.hasConnection();
        case 'database':
          return this.hasDatabase();
        default:
          return false;
      }
    });
  }

  withProject(project) {
    return new Context({
      project,
      environment: this.environment,
      connection: this.connection,
      database: this.database,
    });
  }

  withEnvironment(environment) {
    return new Context({
      project: this.project,
      environment,
      connection: this.connection,
      database: this.database,
    });
  }

  withConnection(connection) {
    return new Context({
      project: this.project,
      environment: this.environment,
      connection,
      database: this.database,
    });
  }

  withDatabase(database) {
    return new Context({
      project: this.project,
      environment: this.environment,
      connection: this.connection,
      database,
    });
  }

  toJSON() {
    return {
      project: this.project,
      environment: this.environment,
      connection: this.connection,
      database: this.database,
    };
  }
}
