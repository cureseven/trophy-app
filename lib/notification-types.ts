export const NOTIFICATION_TYPE = {
  followingPublished: "FOLLOWING_PUBLISHED",
  trophyReceived: "TROPHY_RECEIVED",
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];

export const NOTIFICATION_LIMIT = 5;
