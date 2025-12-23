import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      emailVerified: new Date(),
      profile: {
        create: {
          bio: 'System administrator',
        },
      },
    },
  });
  console.log('Created admin user:', admin.email);

  // Create regular user
  const userPassword = await bcrypt.hash('User123!', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Test User',
      password: userPassword,
      role: 'USER',
      emailVerified: new Date(),
      profile: {
        create: {
          bio: 'Regular user account',
        },
      },
    },
  });
  console.log('Created test user:', user.email);

  // Create email templates
  const templates = [
    {
      name: 'welcome',
      subject: 'Welcome to MVP App, {{userName}}!',
      body: '<h1>Welcome {{userName}}!</h1><p>Thank you for joining us.</p><a href="{{loginUrl}}">Get Started</a>',
      variables: ['userName', 'loginUrl'],
    },
    {
      name: 'password-reset',
      subject: 'Reset Your Password',
      body: '<h1>Password Reset</h1><p>Hi {{userName}},</p><p>Click the link below to reset your password:</p><a href="{{resetUrl}}">Reset Password</a><p>This link expires in {{expiresIn}}.</p>',
      variables: ['userName', 'resetUrl', 'expiresIn'],
    },
    {
      name: 'email-verification',
      subject: 'Verify Your Email',
      body: '<h1>Email Verification</h1><p>Hi {{userName}},</p><p>Please verify your email by clicking:</p><a href="{{verifyUrl}}">Verify Email</a>',
      variables: ['userName', 'verifyUrl'],
    },
  ];

  for (const template of templates) {
    await prisma.emailTemplate.upsert({
      where: { name: template.name },
      update: template,
      create: template,
    });
    console.log('Created email template:', template.name);
  }

  // Create sample notifications for admin
  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        title: 'Welcome to MVP App',
        message: 'Your admin account has been created successfully.',
        type: 'SUCCESS',
      },
      {
        userId: admin.id,
        title: 'System Update',
        message: 'The system has been updated to the latest version.',
        type: 'INFO',
      },
    ],
    skipDuplicates: true,
  });
  console.log('Created sample notifications');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
