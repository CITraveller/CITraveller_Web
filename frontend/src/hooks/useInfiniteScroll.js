/**
 * useInfiniteScroll — attach to a sentinel element at the bottom of a list.
 * Calls `onLoadMore` when the sentinel enters the viewport.
 *
 * Usage:
 *   const sentinelRef = useInfiniteScroll({ hasMore, loading, onLoadMore });
 *   ...
 *   <div ref={sentinelRef} />
 */
import { useEffect, useRef, useCallback } from "react";

export function useInfiniteScroll({ hasMore, loading, onLoadMore }) {
  const observer = useRef(null);
  const sentinel = useRef(null);

  const callback = useCallback(
    (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !loading) {
        onLoadMore();
      }
    },
    [hasMore, loading, onLoadMore]
  );

  useEffect(() => {
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(callback, { threshold: 0.1 });
    if (sentinel.current) observer.current.observe(sentinel.current);
    return () => observer.current?.disconnect();
  }, [callback]);

  return sentinel;
}
