const dateTime = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "America/Toronto",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatDateTime = (date: Date | null): string => (date ? dateTime.format(date) : "未使用");

export const parsePage = (value: string | undefined): number => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};
