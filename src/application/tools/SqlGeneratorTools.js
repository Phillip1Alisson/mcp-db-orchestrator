function escapeValue(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return value.toString();
  }

  if (typeof value === 'boolean') {
    return value ? '1' : '0';
  }

  if (typeof value === 'string') {
    return `'${value.replace(/'/g, "''")}'`;
  }

  return `'${String(value).replace(/'/g, "''")}'`;
}

export async function generateInsert(contextService, args) {
  try {
    if (!args.table) {
      return {
        success: false,
        error: 'Table name is required',
      };
    }

    if (!args.rows || !Array.isArray(args.rows) || args.rows.length === 0) {
      return {
        success: false,
        error: 'At least one row is required',
      };
    }

    const firstRow = args.rows[0];
    const columns = Object.keys(firstRow);
    const columnsStr = columns.join(', ');

    const valuesList = args.rows.map((row) => {
      const values = columns.map((col) => escapeValue(row[col]));
      return `(${values.join(', ')})`;
    });

    const sql = `INSERT INTO ${args.table} (${columnsStr}) VALUES ${valuesList.join(', ')};`;

    return {
      success: true,
      sql,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function generateUpdate(contextService, args) {
  try {
    if (!args.table) {
      return {
        success: false,
        error: 'Table name is required',
      };
    }

    if (!args.values || Object.keys(args.values).length === 0) {
      return {
        success: false,
        error: 'Values object is required',
      };
    }

    if (!args.where) {
      return {
        success: false,
        error: 'WHERE condition is required for UPDATE',
      };
    }

    const setClause = Object.entries(args.values)
      .map(([key, value]) => `${key} = ${escapeValue(value)}`)
      .join(', ');

    const sql = `UPDATE ${args.table} SET ${setClause} WHERE ${args.where};`;

    return {
      success: true,
      sql,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function generateDelete(contextService, args) {
  try {
    if (!args.table) {
      return {
        success: false,
        error: 'Table name is required',
      };
    }

    if (!args.where) {
      return {
        success: false,
        error: 'WHERE condition is required for DELETE',
      };
    }

    const sql = `DELETE FROM ${args.table} WHERE ${args.where};`;

    return {
      success: true,
      sql,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
