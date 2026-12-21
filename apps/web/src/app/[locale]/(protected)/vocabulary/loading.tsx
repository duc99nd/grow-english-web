'use client';

import { Skeleton } from '@english-learning/ui';

export default function VocabularyLoading() {
  return (
    <div className="container py-8 md:py-12">
      {/* Header Skeleton */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Skeleton className="h-6 w-24 mx-auto mb-4" />
        <Skeleton className="h-10 w-3/4 mx-auto mb-4" />
        <Skeleton className="h-6 w-2/3 mx-auto" />
      </div>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {Array.from({ length: 4 }, (_, i) => ({ id: `stat-${Date.now()}-${i}` })).map((item) => (
          <Skeleton key={item.id} className="h-24 rounded-xl" />
        ))}
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }, (_, i) => ({ id: `vocab-${Date.now()}-${i}` })).map((item) => (
          <div key={item.id} className="space-y-3">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
