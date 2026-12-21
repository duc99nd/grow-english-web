'use client';

import { Card } from '@english-learning/ui';
import { useCallback, useEffect, useState } from 'react';

interface ActivityDay {
  date: string;
  xp: number;
}

interface ActivityHeatmapProps {
  accessToken: string;
  days?: number;
}

export function ActivityHeatmap({ accessToken, days = 90 }: ActivityHeatmapProps) {
  const [activities, setActivities] = useState<ActivityDay[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivityCalendar = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await fetch(`/api/users/activity/calendar?days=${days}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Error fetching activity calendar:', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken, days]);

  useEffect(() => {
    fetchActivityCalendar();
  }, [fetchActivityCalendar]);

  if (loading) {
    return (
      <Card className="p-4 animate-pulse">
        <div className="h-32 bg-muted rounded" />
      </Card>
    );
  }

  // Group activities by week
  const weeks = groupByWeeks(activities, days);
  const maxXP = Math.max(...activities.map((a) => a.xp), 1);

  return (
    <Card className="p-6">
      <h3 className="font-semibold mb-4">Activity History</h3>

      <div className="overflow-x-auto">
        <div className="inline-flex flex-col gap-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
            <div key={day} className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground w-8">{i % 2 === 0 ? day : ''}</span>
              <div className="flex gap-1">
                {weeks.map((week) => {
                  const activity = week[i];
                  if (!activity) {
                    return <div key={`${day}-empty-${Math.random()}`} className="w-3 h-3" />;
                  }

                  const intensity = getIntensity(activity.xp, maxXP);
                  return (
                    <div
                      key={activity.date}
                      className={`w-3 h-3 rounded-sm ${intensity} transition-colors hover:ring-2 hover:ring-primary cursor-pointer`}
                      title={`${activity.date}: ${activity.xp} XP`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-muted" />
          <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900/30" />
          <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700/50" />
          <div className="w-3 h-3 rounded-sm bg-green-600 dark:bg-green-600/70" />
          <div className="w-3 h-3 rounded-sm bg-green-700 dark:bg-green-500" />
        </div>
        <span>More</span>
      </div>
    </Card>
  );
}

function groupByWeeks(activities: ActivityDay[], days: number): ActivityDay[][] {
  const weeks: ActivityDay[][] = [];
  const activityMap = new Map(activities.map((a) => [a.date, a]));

  // Start from today and go back 'days' days
  const endDate = new Date();
  endDate.setHours(0, 0, 0, 0);

  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days);

  // Find the Sunday before startDate
  const firstSunday = new Date(startDate);
  firstSunday.setDate(firstSunday.getDate() - firstSunday.getDay());

  let currentWeek: (ActivityDay | null)[] = [];
  const currentDate = new Date(firstSunday);

  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const activity = activityMap.get(dateStr) || { date: dateStr, xp: 0 };

    currentWeek.push(activity);

    // If week is complete (7 days), push it and start new week
    if (currentWeek.length === 7) {
      weeks.push(currentWeek.filter((d): d is ActivityDay => d !== null));
      currentWeek = [];
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Push remaining days
  if (currentWeek.length > 0) {
    weeks.push(currentWeek.filter((d): d is ActivityDay => d !== null));
  }

  return weeks;
}

function getIntensity(xp: number, maxXP: number): string {
  if (xp === 0) return 'bg-muted';

  const ratio = xp / maxXP;
  if (ratio <= 0.2) return 'bg-green-200 dark:bg-green-900/30';
  if (ratio <= 0.4) return 'bg-green-400 dark:bg-green-700/50';
  if (ratio <= 0.6) return 'bg-green-600 dark:bg-green-600/70';
  return 'bg-green-700 dark:bg-green-500';
}
