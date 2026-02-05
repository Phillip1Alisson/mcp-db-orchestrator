export async function setProject(contextService, args) {
  try {
    if (!args.project) {
      return {
        success: false,
        error: 'Project name is required',
      };
    }

    contextService.setProject(args.project);
    return {
      success: true,
      context: contextService.getContext().toJSON(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function setEnvironment(contextService, args) {
  try {
    if (!args.environment) {
      return {
        success: false,
        error: 'Environment name is required',
      };
    }

    contextService.setEnvironment(args.environment);
    return {
      success: true,
      context: contextService.getContext().toJSON(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function setConnection(contextService, args) {
  try {
    if (!args.connection) {
      return {
        success: false,
        error: 'Connection name is required',
      };
    }

    contextService.setConnection(args.connection);
    return {
      success: true,
      context: contextService.getContext().toJSON(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function useDatabase(contextService, args) {
  try {
    if (!args.database) {
      return {
        success: false,
        error: 'Database name is required',
      };
    }

    contextService.useDatabase(args.database);
    return {
      success: true,
      context: contextService.getContext().toJSON(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
