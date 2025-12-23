export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  PASSWORD_RESET: 'password-reset',
  EMAIL_VERIFICATION: 'email-verification',
  NOTIFICATION: 'notification',
} as const;

export type EmailTemplateName = typeof EMAIL_TEMPLATES[keyof typeof EMAIL_TEMPLATES];

// Base email wrapper
const emailWrapper = (content: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f6f9fc;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 40px;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 14px 28px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 20px 0;
    }
    .footer {
      background: #f8f9fa;
      padding: 20px;
      text-align: center;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    ${content}
  </div>
</body>
</html>
`;

// Welcome email template
export const welcomeEmailTemplate = (variables: {
  userName: string;
  loginUrl: string;
}) => emailWrapper(`
  <div class="header">
    <h1>Welcome to Our Platform!</h1>
  </div>
  <div class="content">
    <p>Hi ${variables.userName},</p>
    <p>Thank you for joining us! We're excited to have you on board.</p>
    <p>Your account has been created successfully. You can now access all our features and start exploring.</p>
    <p style="text-align: center;">
      <a href="${variables.loginUrl}" class="button">Get Started</a>
    </p>
    <p>If you have any questions, feel free to reach out to our support team.</p>
    <p>Best regards,<br>The Team</p>
  </div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} MVP App. All rights reserved.</p>
  </div>
`);

// Password reset email template
export const passwordResetTemplate = (variables: {
  userName: string;
  resetUrl: string;
  expiresIn: string;
}) => emailWrapper(`
  <div class="header">
    <h1>Reset Your Password</h1>
  </div>
  <div class="content">
    <p>Hi ${variables.userName},</p>
    <p>We received a request to reset your password. Click the button below to create a new password:</p>
    <p style="text-align: center;">
      <a href="${variables.resetUrl}" class="button">Reset Password</a>
    </p>
    <p><strong>This link will expire in ${variables.expiresIn}.</strong></p>
    <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
    <p>Best regards,<br>The Team</p>
  </div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} MVP App. All rights reserved.</p>
  </div>
`);

// Email verification template
export const emailVerificationTemplate = (variables: {
  userName: string;
  verifyUrl: string;
}) => emailWrapper(`
  <div class="header">
    <h1>Verify Your Email</h1>
  </div>
  <div class="content">
    <p>Hi ${variables.userName},</p>
    <p>Please verify your email address by clicking the button below:</p>
    <p style="text-align: center;">
      <a href="${variables.verifyUrl}" class="button">Verify Email</a>
    </p>
    <p>If you didn't create an account, you can safely ignore this email.</p>
    <p>Best regards,<br>The Team</p>
  </div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} MVP App. All rights reserved.</p>
  </div>
`);

// Notification email template
export const notificationEmailTemplate = (variables: {
  userName: string;
  title: string;
  message: string;
  actionUrl?: string;
  actionText?: string;
}) => emailWrapper(`
  <div class="header">
    <h1>${variables.title}</h1>
  </div>
  <div class="content">
    <p>Hi ${variables.userName},</p>
    <p>${variables.message}</p>
    ${variables.actionUrl && variables.actionText ? `
    <p style="text-align: center;">
      <a href="${variables.actionUrl}" class="button">${variables.actionText}</a>
    </p>
    ` : ''}
    <p>Best regards,<br>The Team</p>
  </div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} MVP App. All rights reserved.</p>
  </div>
`);
