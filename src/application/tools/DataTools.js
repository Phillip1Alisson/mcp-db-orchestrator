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

function buildSelectQuery(table, fields, where, limit, groupBy, database) {
  const fieldsClause = fields && fields.length > 0 ? fields.join(', ') : '*';
  const tableName = database ? `${database}.${table}` : table;
  let query = `SELECT ${fieldsClause} FROM ${tableName}`;

  if (where) {
    query += ` WHERE ${where}`;
  }

  if (groupBy) {
    query += ` GROUP BY ${groupBy}`;
  }

  if (limit) {
    query += ` LIMIT ${limit}`;
  }

  return query;
}

function buildJoinQuery(tables, on, where, limit, groupBy, database, fields) {
  if (tables.length < 2) {
    throw new Error('At least two tables are required for JOIN');
  }

  const tablePrefix = database ? `${database}.` : '';
  const fieldsClause = fields && fields.length > 0 ? fields.join(', ') : '*';
  let query = `SELECT ${fieldsClause} FROM ${tablePrefix}${tables[0]}`;

  for (let i = 1; i < tables.length; i++) {
    query += ` JOIN ${tablePrefix}${tables[i]} ON ${on}`;
  }

  if (where) {
    query += ` WHERE ${where}`;
  }

  if (groupBy) {
    query += ` GROUP BY ${groupBy}`;
  }

  if (limit) {
    query += ` LIMIT ${limit}`;
  }

  return query;
}

export async function select(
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

    const query = buildSelectQuery(
      args.table,
      args.fields,
      args.where,
      args.limit,
      args.groupBy,
      context.database
    );

    const data = await driver.executeSelect(query);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function join(
  registryService,
  contextService,
  driverFactory,
  driverCache,
  args
) {
  try {
    if (!args.tables || !Array.isArray(args.tables) || args.tables.length < 2) {
      return {
        success: false,
        error: 'At least two tables are required for JOIN',
      };
    }

    if (!args.on) {
      return {
        success: false,
        error: 'ON condition is required for JOIN',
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

    const query = buildJoinQuery(args.tables, args.on, args.where, args.limit, args.groupBy, context.database, args.fields);

    const data = await driver.executeSelect(query);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
