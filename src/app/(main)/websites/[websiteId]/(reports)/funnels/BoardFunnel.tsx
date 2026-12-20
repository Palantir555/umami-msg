import { Text } from '@umami/react-zen';
import { EmptyPlaceholder } from '@/components/common/EmptyPlaceholder';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { useFunnelDefinitionQuery } from '@/components/hooks/queries/useSavedDefinitionsQuery';
import { Link2Off } from '@/components/icons';
import { CompactFunnel } from './CompactFunnel';
import { Funnel } from './Funnel';

export function BoardFunnel({
  websiteId,
  reportId,
  isPreview,
  layout,
}: {
  websiteId: string;
  reportId?: string;
  isPreview?: boolean;
  layout?: 'compact' | 'detailed';
}) {
  const { data, isLoading, error, isFetching } = useFunnelDefinitionQuery(
    websiteId,
    reportId || '',
  );

  if (!reportId) {
    return (
      <EmptyPlaceholder
        {...(isPreview
          ? {
              title: 'Select a funnel',
              description: 'Choose a saved funnel to preview.',
            }
          : {
              icon: <Link2Off />,
              title: 'Reconnect funnel',
              description: 'Choose a funnel for this website.',
            })}
      />
    );
  }

  if (data && (data.type !== 'funnel' || data.websiteId !== websiteId)) {
    return (
      <EmptyPlaceholder
        title="Funnel unavailable"
        description="This saved funnel is no longer available for the selected website."
      />
    );
  }

  return (
    <LoadingPanel data={data} isLoading={isLoading} isFetching={isFetching} error={error}>
      {data && layout === 'compact' ? (
        <CompactFunnel id={data.id} websiteId={websiteId} name={data.name} />
      ) : data ? (
        <Funnel
          id={data.id}
          name={data.name}
          type={data.type}
          parameters={data.parameters}
          websiteId={websiteId}
          allowEdit={false}
          allowMaximize={false}
        />
      ) : (
        <Text color="muted">Funnel unavailable</Text>
      )}
    </LoadingPanel>
  );
}
