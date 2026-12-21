'use client';

import { Skeleton } from '@english-learning/ui';

export default function CoursesLoading() {
  return (
    <div className="container py-8 md:py-12">
      {/* Header Skeleton */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Skeleton className="h-6 w-24 mx-auto mb-4" />
        <Skeleton className="h-10 w-3/4 mx-auto mb-4" />
        <Skeleton className="h-5 w-2/3 mx-auto" />
      </div>

      {/* Filter Skeleton */}
      <div className="flex gap-4 mb-8">
        {Array.from({ length: 4 }, (_, i) => ({ id: `filter-${Date.now()}-${i}` })).map((item) => (
          <Skeleton key={item.id} className="h-10 w-28 rounded-lg" />
        ))}
      </div>

      {/* Course Grid Skeleton */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }, (_, i) => ({ id: `course-${Date.now()}-${i}` })).map((item) => (
          <div key={item.id} className="border rounded-xl overflow-hidden">
            <Skeleton className="h-48" />
            <div className="p-4 space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex justify-between pt-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
