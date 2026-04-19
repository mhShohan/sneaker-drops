'use client';

import { RecentPurchase } from '@/lib/types';

interface ActivityFeedProps {
  purchases: RecentPurchase[];
}

/**
 * Displays the top 3 most recent successful purchasers for a drop.
 * Updates in real-time via WebSocket events.
 */
export function ActivityFeed({ purchases }: ActivityFeedProps) {
  if (purchases.length === 0) {
    return <p className='text-xs text-muted-foreground italic'>No purchases yet</p>;
  }

  return (
    <div className='space-y-1'>
      <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
        Recent Purchases
      </p>
      {purchases.map((purchase) => (
        <div key={purchase.id} className='flex items-center justify-between text-sm'>
          <span className='font-medium'>@{purchase.username}</span>
          <span className='text-xs text-muted-foreground'>
            {formatTimeAgo(purchase.purchasedAt)}
          </span>
        </div>
      ))}
    </div>
  );
}

// Simple relative time formatter
function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
