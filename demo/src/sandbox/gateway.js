let host;

export const connect = (helpers) => {
  host = helpers;
};

const ask =
  (contract, operation) =>
  (...args) =>
    host.gateway(contract, operation, args);

export const gateway = {
  api: { fetch: ask('api', 'fetch') },
  storage: { get: ask('storage', 'get'), list: ask('storage', 'list'), save: ask('storage', 'save') },
};
