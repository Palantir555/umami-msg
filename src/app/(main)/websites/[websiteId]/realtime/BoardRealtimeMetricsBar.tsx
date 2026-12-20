import { LoadingPanel } from '@/components/common/LoadingPanel';
import { useMessages, useRealtimeQuery } from '@/components/hooks';
import { Eye, Globe, Users, Zap } from '@/components/icons';
import { REALTIME_RANGE } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { RealtimeData } from '@/lib/types';
import styles from './BoardRealtimeMetricsBar.module.css';

function viewsByMinute({ series, timestamp }: RealtimeData) {
  const minute = 60000;
  const end = Math.floor(timestamp / minute);
  const counts = new Map(
    series.views.map(point => [Math.floor(Date.parse(point.x) / minute), Number(point.y)]),
  );
  // The API includes the partial current minute as well as the preceding full minutes.
  return Array.from({ length: REALTIME_RANGE + 1 }, (_, index) => {
    const time = end - REALTIME_RANGE + index;
    return { time: time * minute, count: counts.get(time) ?? 0 };
  });
}

function TrafficStrip({ data }: { data: RealtimeData }) {
  const { t, labels } = useMessages();
  const bars = viewsByMinute(data);
  const peak = Math.max(1, ...bars.map(bar => bar.count));
  // The realtime endpoint derives these two counts from its bounded activity feed.
  const recent = 'Based on the latest 100 activities in the realtime window';
  const stats = [
    { label: t(labels.visitors), value: data.totals.visitors, icon: Users, color: '#7164ec' },
    { label: t(labels.views), value: data.totals.views, icon: Eye, color: '#238acc' },
    {
      label: t(labels.events),
      value: data.totals.events,
      title: recent,
      icon: Zap,
      color: '#ef9452',
    },
    {
      label: t(labels.countries),
      value: data.totals.countries,
      title: recent,
      icon: Globe,
      color: '#0bad91',
    },
  ];
  return (
    <div className={styles.strip}>
      {stats.map(({ label, value, icon: Icon, color, title }) => (
        <div key={label} title={title} className={styles.stat}>
          <span>
            <Icon color={color} size={18} />
            {label}
          </span>
          <strong>{formatNumber(value)}</strong>
        </div>
      ))}
      <div className={styles.timeline}>
        <span>
          {t(labels.views)} per minute · Last {REALTIME_RANGE} min
        </span>
        <div className={styles.bars}>
          {bars.map(({ time, count }) => (
            <div
              key={time}
              title={`${new Date(time).toLocaleTimeString()} · ${count} ${t(labels.views)}`}
              style={{ height: `${(100 * count) / peak}%`, opacity: count ? 1 : 0.25 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function BoardRealtimeMetricsBar({ websiteId }: { websiteId: string }) {
  const { data, isLoading, error } = useRealtimeQuery(websiteId);
  return (
    <LoadingPanel data={data} isLoading={isLoading} error={error} minHeight="80px">
      {data && <TrafficStrip data={data} />}
    </LoadingPanel>
  );
}
