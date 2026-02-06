export * from './helpers';

export const isQrExpired = (startTime: number): boolean => {
  if (!startTime) return false;
  const currentTime = Date.now();
  const expireTime = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  return currentTime - startTime > expireTime;
};
