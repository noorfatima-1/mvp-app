import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { emailService } from '@/lib/email/email.service';
import { sendEmailSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedFields = sendEmailSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { success: false, error: validatedFields.error.errors[0].message },
        { status: 400 }
      );
    }

    const { to, subject, html, templateName, variables } = validatedFields.data;

    let result;
    if (templateName && variables) {
      result = await emailService.sendWithTemplate(
        templateName,
        Array.isArray(to) ? to[0] : to,
        variables,
        session.user.id
      );
    } else {
      result = await emailService.send({
        to,
        subject,
        html,
        userId: session.user.id,
      });
    }

    if (result.success) {
      return NextResponse.json({
        success: true,
        data: { messageId: result.messageId },
      });
    }

    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  } catch (error) {
    console.error('Send email error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
