'use client';

import { Skeleton } from '@english-learning/ui';

export default function BlogLoading() {
  return (
    <div className="container py-8 md:py-12">
      {/* Header Skeleton */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Skeleton className="h-6 w-20 mx-auto mb-4" />
        <Skeleton className="h-10 w-2/3 mx-auto mb-4" />
        <Skeleton className="h-5 w-1/2 mx-auto" />
      </div>

      {/* Search & Categories Skeleton */}
      <div className="flex flex-col lg:flex-row gap-6 mb-10">
        <Skeleton className="h-12 w-full max-w-md" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }, (_, i) => ({ id: `category-${Date.now()}-${i}` })).map(
            (item) => (
              <Skeleton key={item.id} className="h-8 w-24 rounded-full" />
            )
          )}
        </div>
      </div>

      {/* Featured Post Skeleton */}
      <Skeleton className="h-64 md:h-80 rounded-2xl mb-12" />

      {/* Blog Grid Skeleton */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {Array.from({ length: 6 }, (_, i) => ({ id: `blog-${Date.now()}-${i}` })).map((item) => (
          <div key={item.id} className="space-y-3">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <div className="flex justify-between">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
