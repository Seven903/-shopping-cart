import * as Joi from 'joi';

/**
 * Esquema de validação das variáveis de ambiente usando Joi.
 * Garante que todas as variáveis necessárias estejam presentes e com tipos corretos.
 * - DATABASE_PATH: caminho do arquivo SQLite
 * - JWT_SECRET: chave secreta JWT (mín. 32 caracteres, obrigatória)
 * - JWT_EXPIRATION: tempo de expiração do access token
 * - JWT_REFRESH_EXPIRATION: tempo de expiração do refresh token
 * - PORT: porta do servidor HTTP
 * - CORS_ORIGIN: origem permitida para CORS
 * - UPLOAD_DIR: diretório de upload de arquivos
 * - MAX_FILE_SIZE: tamanho máximo de arquivo em bytes
 */
export const envValidationSchema = Joi.object({
  DATABASE_PATH: Joi.string().default('./data/shopping-cart.sqlite'),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRATION: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRATION: Joi.string().default('7d'),
  PORT: Joi.number().default(3000),
  CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
  UPLOAD_DIR: Joi.string().default('./uploads'),
  MAX_FILE_SIZE: Joi.number().default(2_097_152),
});
