import { useCallback, useEffect, useRef, useState } from 'react';

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  initialPosition?: Position;
  onDragEnd?: (position: Position) => void;
  snapToEdge?: boolean;
  snapThreshold?: number;
}

export function useDraggable({
  initialPosition,
  onDragEnd,
  snapToEdge = true,
  snapThreshold = 50,
}: UseDraggableOptions = {}) {
  const [position, setPosition] = useState<Position>(initialPosition || { x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const dragStartPos = useRef<Position>({ x: 0, y: 0 });
  const elementStartPos = useRef<Position>({ x: 0, y: 0 });

  // Update position when initialPosition changes
  useEffect(() => {
    if (initialPosition) {
      setPosition(initialPosition);
    }
  }, [initialPosition]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Only allow dragging from specific handle areas (e.g., header)
      const target = e.target as HTMLElement;
      if (!target.closest('[data-drag-handle]')) {
        return;
      }

      e.preventDefault();
      setIsDragging(true);
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      elementStartPos.current = { ...position };
    },
    [position]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-drag-handle]')) {
        return;
      }

      const touch = e.touches[0];
      setIsDragging(true);
      dragStartPos.current = { x: touch.clientX, y: touch.clientY };
      elementStartPos.current = { ...position };
    },
    [position]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;

      let newX = elementStartPos.current.x + deltaX;
      let newY = elementStartPos.current.y + deltaY;

      // Constrain to viewport
      if (dragRef.current) {
        const rect = dragRef.current.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width;
        const maxY = window.innerHeight - rect.height;

        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));
      }

      setPosition({ x: newX, y: newY });
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      const deltaX = touch.clientX - dragStartPos.current.x;
      const deltaY = touch.clientY - dragStartPos.current.y;

      let newX = elementStartPos.current.x + deltaX;
      let newY = elementStartPos.current.y + deltaY;

      if (dragRef.current) {
        const rect = dragRef.current.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width;
        const maxY = window.innerHeight - rect.height;

        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));
      }

      setPosition({ x: newX, y: newY });
    };

    const handleEnd = () => {
      setIsDragging(false);

      const finalPosition = { ...position };

      // Snap to edges if close enough
      if (snapToEdge && dragRef.current) {
        const rect = dragRef.current.getBoundingClientRect();
        const { x, y } = position;

        // Snap to left edge
        if (x < snapThreshold) {
          finalPosition.x = 0;
        }
        // Snap to right edge
        else if (window.innerWidth - (x + rect.width) < snapThreshold) {
          finalPosition.x = window.innerWidth - rect.width;
        }

        // Snap to top edge
        if (y < snapThreshold) {
          finalPosition.y = 0;
        }
        // Snap to bottom edge
        else if (window.innerHeight - (y + rect.height) < snapThreshold) {
          finalPosition.y = window.innerHeight - rect.height;
        }

        setPosition(finalPosition);
      }

      onDragEnd?.(finalPosition);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, position, snapToEdge, snapThreshold, onDragEnd]);

  return {
    dragRef,
    position,
    isDragging,
    handleMouseDown,
    handleTouchStart,
    setPosition,
  };
}
