"use server";

import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NOTIFICATION_LIMIT, NOTIFICATION_TYPE, type NotificationType } from "@/lib/notification-types";

export type NotificationItem = {
  id: string;
  type: NotificationType;
  trophyId: string;
  actorUsername: string;
  trophyTitle: string;
};

export type NotificationSummary = {
  items: NotificationItem[];
  totalCount: number;
};

function toNotificationType(value: string): NotificationType {
  return value === NOTIFICATION_TYPE.trophyReceived
    ? NOTIFICATION_TYPE.trophyReceived
    : NOTIFICATION_TYPE.followingPublished;
}

export async function getNotifications(): Promise<NotificationSummary> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { items: [], totalCount: 0 };
  }

  const [rows, totalCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: NOTIFICATION_LIMIT,
      include: {
        actor: { select: { username: true } },
        trophy: { select: { title: true } },
      },
    }),
    prisma.notification.count({ where: { userId } }),
  ]);

  return {
    items: rows.map((r) => ({
      id: r.id,
      type: toNotificationType(r.type),
      trophyId: r.trophyId,
      actorUsername: r.actor.username,
      trophyTitle: r.trophy.title,
    })),
    totalCount,
  };
}

export async function deleteNotificationAction(notificationId: string): Promise<void> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }
  await prisma.notification.deleteMany({ where: { id: notificationId, userId } });
}
