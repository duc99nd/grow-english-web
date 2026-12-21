'use client';

import { useDraggable } from '@/hooks/useDraggable';
import { useQuickLookupStore } from '@/stores/quick-lookup-store';
import { Button, Card, Tabs, TabsContent, TabsList, TabsTrigger } from '@english-learning/ui';
import { GripVertical, Settings, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect } from 'react';
import { DictionaryTab } from './dictionary-tab';
import { TranslateTab } from './translate-tab';

export function QuickLookupPanel() {
  const { isOpen, close, activeTab, setActiveTab, position, setPosition, settings, toggleAudio } =
    useQuickLookupStore();

  const {
    dragRef,
    position: dragPosition,
    isDragging,
    handleMouseDown,
    handleTouchStart,
  } = useDraggable({
    initialPosition: position || undefined,
    onDragEnd: (pos) => {
      setPosition(pos);
    },
    snapToEdge: true,
    snapThreshold: 50,
  });

  // Update position when dragging
  useEffect(() => {
    if (isDragging) {
      setPosition(dragPosition);
    }
  }, [dragPosition, isDragging, setPosition]);

  // Calculate default position (bottom-right)
  const style = position
    ? {
        position: 'fixed' as const,
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 9999,
      }
    : {
        position: 'fixed' as const,
        bottom: '6rem',
        right: '1.5rem',
        zIndex: 9999,
      };

  if (!isOpen) return null;

  return (
    <Card
      ref={dragRef}
      style={style}
      className={`
        w-[400px] h-[600px] shadow-2xl border-2
        transition-opacity duration-300
        ${isDragging ? 'cursor-grabbing' : ''}
        ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
      `}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <div className="flex flex-col h-full">
        {/* Header with drag handle */}
        <div
          data-drag-handle
          className="flex items-center justify-between p-3 border-b cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm">Quick Lookup</h3>
          </div>

          <div className="flex items-center gap-1">
            {/* Audio Toggle */}
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                toggleAudio();
              }}
              className="h-8 w-8"
              title={settings.audioEnabled ? 'Disable audio' : 'Enable audio'}
            >
              {settings.audioEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </Button>

            {/* Settings (Future) */}
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              title="Settings (Coming soon)"
              disabled
            >
              <Settings className="h-4 w-4" />
            </Button>

            {/* Close */}
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Tabs Content */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as 'dictionary' | 'translate')}
          className="flex-1 flex flex-col overflow-hidden"
        >
          <TabsList className="w-full justify-start rounded-none border-b">
            <TabsTrigger value="dictionary" className="flex-1">
              Dictionary
            </TabsTrigger>
            <TabsTrigger value="translate" className="flex-1">
              Translate
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dictionary" className="flex-1 m-0 overflow-hidden">
            <DictionaryTab />
          </TabsContent>

          <TabsContent value="translate" className="flex-1 m-0 overflow-hidden">
            <TranslateTab />
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
}
