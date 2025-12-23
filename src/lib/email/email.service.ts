import { Resend } from 'resend';
import { prisma } from '@/lib/prisma';
import { EmailStatus } from '@prisma/client';

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  templateId?: string;
  userId?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

class EmailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async send(options: SendEmailOptions): Promise<EmailResult> {
    const { to, subject, html, text, templateId, userId } = options;
    const recipients = Array.isArray(to) ? to : [to];

    // Create email log entry
    const emailLog = await prisma.emailLog.create({
      data: {
        to: recipients.join(', '),
        subject,
        body: html,
        userId,
        templateId,
        status: EmailStatus.PENDING,
      },
    });

    try {
      const { data, error } = await this.resend.emails.send({
        from: process.env.EMAIL_FROM || 'noreply@example.com',
        to: recipients,
        subject,
        html,
        text,
      });

      if (error) {
        await this.updateLogStatus(emailLog.id, EmailStatus.FAILED, error.message);
        return { success: false, error: error.message };
      }

      await this.updateLogStatus(emailLog.id, EmailStatus.SENT);
      return { success: true, messageId: data?.id };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.updateLogStatus(emailLog.id, EmailStatus.FAILED, errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  private async updateLogStatus(
    logId: string,
    status: EmailStatus,
    errorMsg?: string
  ): Promise<void> {
    await prisma.emailLog.update({
      where: { id: logId },
      data: {
        status,
        errorMsg,
        sentAt: status === EmailStatus.SENT ? new Date() : undefined,
      },
    });
  }

  async sendWithTemplate(
    templateName: string,
    to: string,
    variables: Record<string, string>,
    userId?: string
  ): Promise<EmailResult> {
    const template = await prisma.emailTemplate.findUnique({
      where: { name: templateName },
    });

    if (!template || !template.isActive) {
      return { success: false, error: 'Template not found or inactive' };
    }

    let html = template.body;
    let subject = template.subject;

    // Replace variables in template
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(regex, value);
      subject = subject.replace(regex, value);
    });

    return this.send({
      to,
      subject,
      html,
      templateId: template.id,
      userId,
    });
  }

  // Queue email for later sending
  async queue(options: SendEmailOptions & { scheduledAt?: Date; priority?: number }): Promise<void> {
    const { to, subject, html, scheduledAt, priority = 0 } = options;
    const recipients = Array.isArray(to) ? to : [to];

    await prisma.emailQueue.create({
      data: {
        to: recipients.join(', '),
        subject,
        body: html,
        scheduledAt: scheduledAt || new Date(),
        priority,
      },
    });
  }

  // Process queued emails (called by cron job)
  async processQueue(batchSize: number = 10): Promise<{ processed: number; failed: number }> {
    const queuedEmails = await prisma.emailQueue.findMany({
      where: {
        scheduledAt: { lte: new Date() },
        attempts: { lt: 3 },
      },
      orderBy: [{ priority: 'desc' }, { scheduledAt: 'asc' }],
      take: batchSize,
    });

    let processed = 0;
    let failed = 0;

    for (const email of queuedEmails) {
      const result = await this.send({
        to: email.to,
        subject: email.subject,
        html: email.body,
      });

      if (result.success) {
        await prisma.emailQueue.delete({ where: { id: email.id } });
        processed++;
      } else {
        await prisma.emailQueue.update({
          where: { id: email.id },
          data: { attempts: { increment: 1 } },
        });
        failed++;
      }
    }

    return { processed, failed };
  }

  // Get email logs
  async getLogs(options: {
    userId?: string;
    status?: EmailStatus;
    page?: number;
    limit?: number;
  }) {
    const { userId, status, page = 1, limit = 10 } = options;

    const where = {
      ...(userId && { userId }),
      ...(status && { status }),
    };

    const [logs, total] = await Promise.all([
      prisma.emailLog.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, name: true } },
          template: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.emailLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const emailService = new EmailService();
