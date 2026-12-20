import { Empty } from '@/components/common/Empty';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import {
  useMessages,
  usePropertyValuesQuery,
  useWebsiteExpandedMetricsQuery,
} from '@/components/hooks';
import { Download } from '@/components/icons';
import {
  getOtherTotal,
  getPropertyTableData,
} from '@/components/property-data/getPropertyTableData';
import styles from './BoardDownloads.module.css';

const FILE_LIMIT = 5;

export function BoardDownloads({
  websiteId,
  downloadEvent,
  fileProperty,
}: {
  websiteId: string;
  downloadEvent?: string;
  fileProperty?: string;
}) {
  const { t, labels } = useMessages();
  const enabled = !!(websiteId && downloadEvent && fileProperty);
  // One visitor can click several files. Count visitors across the event, never per file.
  const events = useWebsiteExpandedMetricsQuery(
    websiteId,
    { type: 'event', event: `eq.${downloadEvent}` },
    { enabled, placeholderData: undefined },
  );
  const files = usePropertyValuesQuery(
    'event',
    websiteId,
    fileProperty,
    undefined,
    [],
    downloadEvent,
    {
      enabled,
    },
  );

  if (!enabled) return <Empty message={t(labels.selectEvent)} />;

  const event = events.data?.find(row => row.name === downloadEvent);
  const clicks = Number(event?.pageviews ?? 0);
  const totals = (files.data ?? []).slice(0, FILE_LIMIT).map(({ value, total }) => ({
    value: String(value),
    total: Number(total),
  }));
  const other = getOtherTotal(totals, FILE_LIMIT, clicks);
  if (other) totals.push({ value: t(labels.other), total: other });
  const items = getPropertyTableData(totals);

  return (
    <LoadingPanel
      data={events.data && files.data ? { event, items } : undefined}
      isLoading={events.isLoading || files.isLoading}
      error={events.error || files.error}
    >
      <div className={styles.card}>
        <dl className={styles.metrics}>
          <div>
            <dt>{t(labels.visitors)}</dt>
            <dd>
              <Download aria-hidden size={24} />
              {Number(event?.visitors ?? 0).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt>Clicks</dt>
            <dd>{clicks.toLocaleString()}</dd>
          </div>
        </dl>
        {items.length ? (
          <ol className={styles.files} aria-label="Clicks by file">
            {items.map(({ label, count, percent }, index) => (
              <li key={`${index}:${label}`}>
                <span title={label}>{label}</span>
                <strong>{count.toLocaleString()}</strong>
                <div className={styles.track}>
                  <div style={{ width: `${percent}%` }} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <Empty />
        )}
      </div>
    </LoadingPanel>
  );
}
