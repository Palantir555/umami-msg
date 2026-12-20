import { v4 as uuid } from 'uuid';
import { DEFAULT_DOWNLOAD_PROPS } from '@/lib/boards';
import type { BoardColumn, BoardParameters } from '@/lib/types';

export function starterLayout(
  websiteId: string,
  funnels: { id: string }[],
  includeDownloads = false,
): BoardParameters {
  function card(
    type: string,
    title?: string,
    props?: Record<string, unknown>,
    size?: number,
  ): BoardColumn {
    return {
      id: uuid(),
      size,
      component: { type, title, props, entityType: 'website', entityId: websiteId },
    };
  }
  const sources = card('MetricsTable', 'Top referrers', { type: 'referrer', limit: 5 });
  const conversions = funnels
    .slice(0, 2)
    .map(({ id }) => card('Funnel', '', { reportId: id, layout: 'compact' }));
  return {
    rows: [
      { id: uuid(), columns: [card('RealtimeHeader', '')] },
      {
        id: uuid(),
        columns: [
          card('WorldMap', 'Visitors by country', undefined, includeDownloads ? 44 : 60),
          ...(includeDownloads ? [card('Downloads', 'Downloads', DEFAULT_DOWNLOAD_PROPS, 28)] : []),
          card(
            'MetricsTable',
            'Top pages',
            { type: 'path', limit: 10 },
            includeDownloads ? 28 : 40,
          ),
        ],
      },
      {
        id: uuid(),
        columns: [
          ...conversions,
          sources,
          ...(!conversions.length
            ? [card('MetricsTable', 'Devices', { type: 'device', limit: 5 })]
            : []),
        ],
      },
    ],
  };
}
