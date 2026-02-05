export class IContextManager {
  setProject(projectName) {
    throw new Error('setProject() must be implemented');
  }

  setEnvironment(environmentName) {
    throw new Error('setEnvironment() must be implemented');
  }

  setConnection(connectionName) {
    throw new Error('setConnection() must be implemented');
  }

  useDatabase(databaseName) {
    throw new Error('useDatabase() must be implemented');
  }

  getContext() {
    throw new Error('getContext() must be implemented');
  }

  validate(requiredFields) {
    throw new Error('validate() must be implemented');
  }
}
