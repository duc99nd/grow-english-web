'use client';

import { useSoundSettings } from '@/hooks/use-sound';
import { Button, Popover, PopoverContent, PopoverTrigger, Slider } from '@english-learning/ui';
import { Volume2, VolumeX } from 'lucide-react';

export function SoundToggle() {
  const { enabled, volume, setEnabled, setVolume } = useSoundSettings();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          {enabled ? (
            <Volume2 className="h-5 w-5" />
          ) : (
            <VolumeX className="h-5 w-5 text-muted-foreground" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Sound Effects</span>
            <Button
              variant={enabled ? 'default' : 'outline'}
              size="sm"
              onClick={() => setEnabled(!enabled)}
            >
              {enabled ? 'On' : 'Off'}
            </Button>
          </div>

          {enabled && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Volume</span>
                <span>{Math.round(volume * 100)}%</span>
              </div>
              <Slider
                value={[volume * 100]}
                onValueChange={(v: number[]) => setVolume(v[0] / 100)}
                max={100}
                step={5}
              />
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
