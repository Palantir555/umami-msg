import { Button, Icon } from '@umami/react-zen';
import { useEffect, useRef, useState } from 'react';
import { useBoard, useDateRange, useLocale, useTimezone } from '@/components/hooks';
import { Maximize, Minimize } from '@/components/icons';
import { getBoardEntityIds } from '@/lib/boards';
import { useBoardEntityBadgeProps } from '../useBoardEntityBadgeProps';
import styles from './Board.module.css';
import { BoardLive, RefreshStatus } from './BoardLive';
import { BoardViewRow } from './BoardViewRow';

function WallPeriod() {
  const { timezone } = useTimezone();
  const { locale } = useLocale();
  const {
    dateRange: { startDate, endDate },
  } = useDateRange({ timezone });
  const dates = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <small>
      {dates.formatRange(startDate, endDate)} · {timezone}
    </small>
  );
}

export function BoardViewBody({ showEntityBadges = true }: { showEntityBadges?: boolean }) {
  const { board } = useBoard();
  const rows = board?.parameters?.rows ?? [];
  const { websiteIds, pixelIds, linkIds } = getBoardEntityIds(board);
  const singleWebsite = websiteIds.length === 1 && !pixelIds.length && !linkIds.length;
  const site = useBoardEntityBadgeProps(
    'website',
    websiteIds[0],
    showEntityBadges && singleWebsite,
  );
  const container = useRef<HTMLDivElement>(null);
  const [wall, setWall] = useState(false);

  useEffect(() => {
    const exit = () => {
      if (!document.fullscreenElement) setWall(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setWall(false);
    };
    document.addEventListener('fullscreenchange', exit);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('fullscreenchange', exit);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  function toggleWall() {
    if (wall && document.fullscreenElement === container.current) {
      document.exitFullscreen();
    } else if (!wall) {
      // Embedded browsers can deny fullscreen. Keep the viewport-sized layout in that case.
      container.current?.requestFullscreen?.().catch(() => {});
    }
    setWall(!wall);
  }

  return (
    <BoardLive>
      <div ref={container} className={styles.board} data-wall={wall}>
        <div className={styles.toolbar}>
          {site && <strong>{site.name}</strong>}
          {wall && <WallPeriod />}
          {rows.some(row =>
            row.columns.some(c => c.component && c.component.type !== 'TextBlock'),
          ) && <RefreshStatus />}
          <Button
            size="sm"
            variant="quiet"
            onPress={toggleWall}
            style={{ marginInlineStart: 'auto' }}
          >
            <Icon>{wall ? <Minimize /> : <Maximize />}</Icon>
            {wall ? 'Exit wall mode' : 'Wall mode'}
          </Button>
        </div>
        {rows.map(row => (
          <BoardViewRow
            key={row.id}
            columns={row.columns}
            height={row.height}
            showEntityBadges={showEntityBadges && !singleWebsite}
          />
        ))}
      </div>
    </BoardLive>
  );
}
