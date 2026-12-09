import 'dotenv/config';

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const portValue = getRequiredEnv('PORT');
const parsedPort = Number(portValue);

if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

export const PORT = parsedPort;
export const DATABASE_URL = getRequiredEnv('DATABASE_URL');
export const JWT_SECRET = getRequiredEnv('JWT_SECRET');
