import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  DATABASE_URL: Joi.string().required(),
  PORT: Joi.number().default(3000),
  NODE_ENV: Joi.string()
    .valid('development', 'staging', 'production')
    .default('development'),
  SESSION_EXPIRY_HOURS: Joi.number().positive().default(8),
  CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
  RATE_LIMIT_GENERAL: Joi.number().positive().default(100),
  RATE_LIMIT_AUTH: Joi.number().positive().default(10),
  ADMIN_SEED_EMAIL: Joi.string().email().optional(),
  ADMIN_SEED_PASSWORD: Joi.string().optional(),
  BCRYPT_SALT_ROUNDS: Joi.number().min(4).max(31).default(10),
  MAX_LOGIN_ATTEMPTS: Joi.number().min(1).max(100).default(5),
  DEFAULT_USER_PASSWORD: Joi.string().min(8).default('ChangeMe123!'),
  SESSION_CLEANUP_CRON: Joi.string().default('0 * * * *'),
  UPLOAD_DIR: Joi.string().default('./uploads'),
  MAX_FILE_SIZE_MB: Joi.number().positive().default(10),
  MAX_FILES_PER_IDEA: Joi.number().positive().default(10),
  CAMPAIGN_TRANSITION_CRON: Joi.string().default('*/5 * * * *'),
  EMAIL_PROVIDER: Joi.string().valid('console', 'ses').default('console'),
  SES_SENDER_EMAIL: Joi.string().email().optional(),
  SES_REGION: Joi.string().default('us-east-1'),
  ORGANIZATION_NAME: Joi.string().default('Organization'),
  WS_CORS_ORIGIN: Joi.string().default('http://localhost:3001'),
});
