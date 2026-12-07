module.exports = ({ env }) => ({
  'article-wizard': {
    enabled: true,
    resolve: './src/plugins/article-wizard',
  },
  upload: {
    config: {
      security: {
        allowedTypes: ['image/*'],
        // SVG can embed scripts that run when the file is opened from the uploads URL.
        deniedTypes: ['image/svg+xml'],
      },
    },
  },
  email: {
    config: {
      provider: 'nodemailer',
      providerOptions: {
        host: env('SMTP_HOST'),
        port: env.int('SMTP_PORT', 465),
        // true for implicit TLS (465); false for STARTTLS (587).
        secure: env.bool('SMTP_SECURE', true),
        auth: {
          user: env('SMTP_USERNAME'),
          pass: env('SMTP_PASSWORD'),
        },
      },
      settings: {
        defaultFrom: env('SMTP_FROM'),
        defaultReplyTo: env('SMTP_FROM'),
      },
    },
  },
});
