import { readFileSync } from 'fs';
import { load } from 'js-yaml';
import { IRegistry } from '@/domain/interfaces/IRegistry.js';

export class YamlRegistry extends IRegistry {
  constructor() {
    super();
    this.data = null;
  }

  load(filePath) {
    try {
      const fileContent = readFileSync(filePath, 'utf8');
      this.data = load(fileContent);
      this._resolveEnvironmentVariables(this.data);
    } catch (error) {
      throw new Error(`Failed to load registry from ${filePath}: ${error.message}`);
    }
  }

  _resolveEnvironmentVariables(obj, path = '') {
    if (obj === null || typeof obj !== 'object') {
      return;
    }

    if (Array.isArray(obj)) {
      obj.forEach((item, index) => this._resolveEnvironmentVariables(item, `${path}[${index}]`));
      return;
    }

    for (const key in obj) {
      const currentPath = path ? `${path}.${key}` : key;
      if (typeof obj[key] === 'string' && obj[key].startsWith('env:')) {
        const envVar = obj[key].substring(4);
        const envValue = process.env[envVar];
        
        if (envValue === undefined) {
          // For password fields, throw an error if env var is missing (but allow empty string)
          if (key === 'password') {
            throw new Error(
              `Environment variable '${envVar}' is not set. ` +
              `Required for connection at: ${currentPath}. ` +
              `Please set it in your environment or .env file.`
            );
          }
          // For other fields, use empty string as fallback
          obj[key] = '';
        } else {
          // Allow empty string for passwords (they might be intentionally empty or set later)
          obj[key] = envValue;
        }
      } else if (typeof obj[key] === 'object') {
        this._resolveEnvironmentVariables(obj[key], currentPath);
      }
    }
  }

  getProject(projectName) {
    if (!this.data || !this.data.projects) {
      return null;
    }

    const project = this.data.projects[projectName];
    return project || null;
  }

  getConnection(projectName, environmentName, connectionName) {
    const project = this.getProject(projectName);
    if (!project || !project.environments) {
      return null;
    }

    const environment = project.environments[environmentName];
    if (!environment || !environment.connections) {
      return null;
    }

    const connection = environment.connections[connectionName];
    return connection || null;
  }

  listProjects() {
    if (!this.data || !this.data.projects) {
      return [];
    }

    return Object.keys(this.data.projects);
  }

  listEnvironments(projectName) {
    const project = this.getProject(projectName);
    if (!project || !project.environments) {
      return [];
    }

    return Object.keys(project.environments);
  }

  listConnections(projectName, environmentName) {
    const project = this.getProject(projectName);
    if (!project || !project.environments) {
      return [];
    }

    const environment = project.environments[environmentName];
    if (!environment || !environment.connections) {
      return [];
    }

    return Object.keys(environment.connections);
  }
}
