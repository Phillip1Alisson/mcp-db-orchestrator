function getOrCreateDriver(registryService, contextService, driverFactory, driverCache) {
  const context = contextService.getContext();
  const cacheKey = `${context.project}:${context.environment}:${context.connection}`;

  if (driverCache.has(cacheKey)) {
    return driverCache.get(cacheKey);
  }

  const connection = registryService.getConnection(
    context.project,
    context.environment,
    context.connection
  );

  if (!connection) {
    throw new Error('Connection not found');
  }

  const driver = driverFactory.create(connection);
  driverCache.set(cacheKey, driver);
  return driver;
}

function getSchema(context) {
  return context.database || 'public';
}

export async function listProjects(registryService) {
  try {
    const projects = registryService.listProjects();
    return {
      success: true,
      projects,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listEnvironments(registryService, contextService, args) {
  try {
    const context = contextService.getContext();
    if (!context.hasProject()) {
      return {
        success: false,
        error: 'Project must be set in context',
      };
    }

    const environments = registryService.listEnvironments(context.project);
    return {
      success: true,
      environments,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listConnections(registryService, contextService, args) {
  try {
    contextService.validate(['project', 'environment']);

    const context = contextService.getContext();
    const connections = registryService.listConnections(
      context.project,
      context.environment
    );

    return {
      success: true,
      connections,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listDatabases(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection']);

    const context = contextService.getContext();
    const connection = registryService.getConnection(
      context.project,
      context.environment,
      context.connection
    );

    if (!connection) {
      return {
        success: false,
        error: `Connection '${context.connection}' not found for project '${context.project}' and environment '${context.environment}'`,
      };
    }

    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const databases = await driver.listDatabases();

    return {
      success: true,
      databases,
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to list databases: ${error.message}. Please check: 1) Environment variables are set, 2) MySQL connection credentials are correct, 3) User has SHOW DATABASES permission`,
    };
  }
}

export async function listTables(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const tables = await driver.listTables(schema);

    return {
      success: true,
      tables,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function describeTable(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    if (!args.table) {
      return {
        success: false,
        error: 'Table name is required',
      };
    }

    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const description = await driver.describeTable(args.table, schema);

    return {
      success: true,
      description,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listViews(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const views = await driver.listViews(schema);

    return {
      success: true,
      views,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listProcedures(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const procedures = await driver.listProcedures(schema);

    return {
      success: true,
      procedures,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listFunctions(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const functions = await driver.listFunctions(schema);

    return {
      success: true,
      functions,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function listTriggers(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    contextService.validate(['project', 'environment', 'connection', 'database']);

    const context = contextService.getContext();
    const driver = getOrCreateDriver(
      registryService,
      contextService,
      driverFactory,
      driverCache
    );
    const schema = getSchema(context);
    const triggers = await driver.listTriggers(schema);

    return {
      success: true,
      triggers,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
