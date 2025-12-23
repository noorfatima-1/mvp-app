import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { forgotPasswordSchema } from '@/lib/validations';
import { emailService } from '@/lib/email/email.service';
import { passwordResetTemplate } from '@/lib/email/templates';
import { generateToken } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedFields = forgotPasswordSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { success: false, error: validatedFields.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email } = validatedFields.data;

    const user = await prisma.user.findUnique({ where: { email } });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists, a password reset email has been sent',
      });
    }

    // Delete existing tokens for this email
    await prisma.passwordResetToken.deleteMany({ where: { email } });

    // Create new token
    const token = generateToken();
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expires,
      },
    });

    // Send password reset email
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
    await emailService.send({
      to: email,
      subject: 'Reset Your Password',
      html: passwordResetTemplate({
        userName: user.name || 'User',
        resetUrl,
        expiresIn: '1 hour',
      }),
      userId: user.id,
    });

    return NextResponse.json({
      success: true,
      message: 'If an account exists, a password reset email has been sent',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
