import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { registerSchema } from '@/lib/validations';
import { emailService } from '@/lib/email/email.service';
import { welcomeEmailTemplate } from '@/lib/email/templates';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedFields = registerSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { success: false, error: validatedFields.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, password, name } = validatedFields.data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    // Create profile
    await prisma.profile.create({
      data: {
        userId: user.id,
      },
    });

    // Send welcome email
    const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`;
    await emailService.send({
      to: email,
      subject: 'Welcome to MVP App!',
      html: welcomeEmailTemplate({ userName: name, loginUrl }),
      userId: user.id,
    });

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      data: { userId: user.id },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
