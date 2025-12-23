import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Mail, Bell, TrendingUp } from 'lucide-react';

export const metadata = {
  title: 'Dashboard - MVP App',
  description: 'Your dashboard overview',
};

async function getStats(userId: string, isAdmin: boolean) {
  const [notificationCount, emailCount, userCount] = await Promise.all([
    prisma.notification.count({ where: { userId, isRead: false } }),
    isAdmin ? prisma.emailLog.count() : Promise.resolve(0),
    isAdmin ? prisma.user.count() : Promise.resolve(0),
  ]);

  return { notificationCount, emailCount, userCount };
}

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === 'ADMIN';
  const stats = await getStats(session?.user?.id || '', isAdmin);

  const cards = [
    {
      title: 'Unread Notifications',
      value: stats.notificationCount,
      icon: Bell,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    ...(isAdmin
      ? [
          {
            title: 'Total Users',
            value: stats.userCount,
            icon: Users,
            color: 'text-green-600',
            bgColor: 'bg-green-100',
          },
          {
            title: 'Emails Sent',
            value: stats.emailCount,
            icon: Mail,
            color: 'text-purple-600',
            bgColor: 'bg-purple-100',
          },
        ]
      : []),
    {
      title: 'Account Status',
      value: 'Active',
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back, {session?.user?.name || 'User'}!
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {card.title}
                </CardTitle>
                <div className={`rounded-full p-2 ${card.bgColor}`}>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">No recent activity to display.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a
              href="/profile"
              className="block rounded-lg border p-3 hover:bg-gray-50"
            >
              Update your profile
            </a>
            <a
              href="/settings"
              className="block rounded-lg border p-3 hover:bg-gray-50"
            >
              Manage settings
            </a>
            <a
              href="/notifications"
              className="block rounded-lg border p-3 hover:bg-gray-50"
            >
              View notifications
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
