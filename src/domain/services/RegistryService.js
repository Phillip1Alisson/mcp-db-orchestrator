import { IRegistry } from '@/domain/interfaces/IRegistry.js';

export class RegistryService {
  constructor(registry) {
    if (!(registry instanceof IRegistry)) {
      throw new Error('Registry must implement IRegistry interface');
    }
    this.registry = registry;
  }

  getProject(projectName) {
    return this.registry.getProject(projectName);
  }

  getConnection(projectName, environmentName, connectionName) {
    return this.registry.getConnection(projectName, environmentName, connectionName);
  }

  listProjects() {
    return this.registry.listProjects();
  }

  listEnvironments(projectName) {
    return this.registry.listEnvironments(projectName);
  }

  listConnections(projectName, environmentName) {
    return this.registry.listConnections(projectName, environmentName);
  }

  validateConnection(projectName, environmentName, connectionName) {
    const connection = this.getConnection(projectName, environmentName, connectionName);
    if (!connection) {
      return false;
    }

    const requiredFields = ['driver', 'host', 'port', 'user', 'password'];
    return requiredFields.every((field) => connection[field] !== undefined);
  }
}
