import { registerAs } from '@nestjs/config';

// Defines a strongly-typed configuration schema that centralizes environment variables for database, security, and external services.
export const appConfig = registerAs('app', () => {
  // Enforces the presence of critical environment variables to prevent runtime failures due to missing credentials.
  const required = (key: string): string => {
    const value = process.env[key];
    if (!value) {
      throw new Error(
        `Missing required environment variable: ${key}. ` +
          `Please add it to your .env file.`,
      );
    }
    return value;
  };

  const parseDuration = (duration: string): number => {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 24 * 60 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return 24 * 60 * 60 * 1000;
    }
  };

  const jwtExpiration = required('JWT_EXPIRATION');

  return {
    nodeEnv: process.env.NODE_ENV || 'development',

    // Secure Identity Configuration
    jwt: {
      secret: required('JWT_SECRET'),
      expiresIn: jwtExpiration,
      cookieMaxAge: parseDuration(jwtExpiration),
    },

    // Network Security Configuration
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174',
    },

    // Persistent Storage Configuration
    db: {
      url: required('DATABASE_URL'),
    },

    // Federated Identity Configuration
    firebase: {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },

    // Automated Notification Configuration
    mail: {
      apiKey: process.env.RESEND_API_KEY || '',
      from: process.env.MAIL_FROM || 'ECMS <onboarding@resend.dev>',
      appUrl: process.env.APP_URL || 'http://localhost:5173',
    },

    // PayHere payment gateway (merchant secret stays server-side only)
    payhere: {
      merchantId: process.env.PAYHERE_MERCHANT_ID || '',
      merchantSecret: process.env.PAYHERE_MERCHANT_SECRET || '',
      mode: process.env.PAYHERE_MODE || 'sandbox',
      checkoutUrl:
        process.env.PAYHERE_CHECKOUT_URL ||
        'https://sandbox.payhere.lk/pay/checkout',
      notifyUrl: process.env.PAYHERE_NOTIFY_URL || '',
      returnUrl: process.env.PAYHERE_RETURN_URL || '',
      cancelUrl: process.env.PAYHERE_CANCEL_URL || '',
    },
  };
});
