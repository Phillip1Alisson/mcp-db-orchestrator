export class IRegistry {
  getProject(projectName) {
    throw new Error('getProject() must be implemented');
  }

  getConnection(projectName, environmentName, connectionName) {
    throw new Error('getConnection() must be implemented');
  }

  listProjects() {
    throw new Error('listProjects() must be implemented');
  }

  listEnvironments(projectName) {
    throw new Error('listEnvironments() must be implemented');
  }

  listConnections(projectName, environmentName) {
    throw new Error('listConnections() must be implemented');
  }
}
