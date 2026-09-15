import { Link } from "@/i18n/navigation";
import { FollowButton } from "@/components/FollowButton";
import type { FollowListEntry } from "@/lib/actions/follow";

export function FollowListItem({ entry, currentUserId }: { entry: FollowListEntry; currentUserId?: string }) {
  const isSelf = entry.id === currentUserId;

  return (
    <Link
      href={`/${entry.username}`}
      className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
    >
      <span className="font-bold text-foreground">{entry.username}</span>
      {!isSelf && currentUserId && (
        <FollowButton targetUserId={entry.id} initialIsFollowing={entry.isFollowedByMe} />
      )}
    </Link>
  );
}
