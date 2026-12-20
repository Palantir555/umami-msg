import { Column, Row, Text } from '@umami/react-zen';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { useFunnelQuery, useMessages } from '@/components/hooks';
import { formatLongNumber } from '@/lib/format';
import { formatPercent } from './format';

export function CompactFunnel({
  websiteId,
  id,
  name,
}: {
  websiteId: string;
  id: string;
  name: string;
}) {
  const { t, labels } = useMessages();
  const { data, isLoading, error } = useFunnelQuery({ websiteId, id });
  const total = data?.[0]?.visitors || 0;
  return (
    <Column gap="3">
      <Text weight="bold" size="lg">
        {name}
      </Text>
      <LoadingPanel data={data} error={error} isLoading={isLoading}>
        <Row gap="2" alignItems="center">
          <Text size="3xl" weight="bold">
            {total ? formatPercent(data.at(-1).remaining) : '0%'}
          </Text>
          <Text color="muted" size="sm">
            {t(labels.conversionRate)}
          </Text>
        </Row>
        {data?.map(({ type, value, visitors }, index) => (
          <Column key={`${index}-${value}`} gap="1">
            <Row justifyContent="space-between" gap="2">
              <Text truncate title={`${type}: ${value}`}>
                {value}
              </Text>
              <strong title={String(visitors)}>{formatLongNumber(visitors)}</strong>
            </Row>
            <div
              style={{
                borderRadius: 6,
                background: 'var(--zen-surface-sunken)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: 8,
                  width: `${total ? (visitors / total) * 100 : 0}%`,
                  background: 'linear-gradient(90deg, #5756d8, #36b5ce)',
                  borderRadius: 6,
                }}
              />
            </div>
          </Column>
        ))}
      </LoadingPanel>
    </Column>
  );
}
