export const createLogger = (serviceName: string) => ({
  service: serviceName,
  log: (msg: string, ctx?: any) => console.log(JSON.stringify({ service: serviceName, level: 'info', message: msg, ...ctx, timestamp: new Date().toISOString() })),
  error: (msg: string, ctx?: any) => console.error(JSON.stringify({ service: serviceName, level: 'error', message: msg, ...ctx, timestamp: new Date().toISOString() })),
  warn: (msg: string, ctx?: any) => console.warn(JSON.stringify({ service: serviceName, level: 'warn', message: msg, ...ctx, timestamp: new Date().toISOString() })),
});
