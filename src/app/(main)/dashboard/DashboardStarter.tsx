import { Button, Checkbox, Icon, Row, Text } from '@umami/react-zen';
import { useState } from 'react';
import { Panel } from '@/components/common/Panel';
import { useBoard } from '@/components/hooks';
import { useFunnelsQuery } from '@/components/hooks/queries/useSavedDefinitionsQuery';
import { LayoutDashboard } from '@/components/icons';
import { WebsiteSelect } from '@/components/input/WebsiteSelect';
import { starterLayout } from './starterLayout';

export function DashboardStarter() {
  const { board, updateBoard } = useBoard();
  const [websiteId, setWebsiteId] = useState<string>();
  const [downloads, setDownloads] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { data, isFetching, error } = useFunnelsQuery({ websiteId });
  const rows = board.parameters?.rows ?? [];
  const hasContent = rows.some(row => row.columns.some(column => column.component));

  function applyLayout() {
    const layout = starterLayout(websiteId, data?.data ?? [], downloads);
    updateBoard({
      parameters: {
        ...board.parameters,
        rows: hasContent ? [...rows, ...layout.rows] : layout.rows,
      },
    });
    setExpanded(false);
    setWebsiteId(undefined);
  }

  if (hasContent && !expanded) {
    return (
      <Row marginBottom="4">
        <Button variant="outline" onPress={() => setExpanded(true)}>
          <Icon>
            <LayoutDashboard />
          </Icon>
          Add traffic overview
        </Button>
      </Row>
    );
  }

  return (
    <Panel marginBottom="4" title="Traffic overview">
      <Text color="muted">
        Last 30 minutes, world map, top pages, referrers and up to two saved funnels
      </Text>
      <Row alignItems="center" gap="3" style={{ flexWrap: 'wrap' }}>
        <WebsiteSelect
          websiteId={websiteId}
          includeTeams
          onChange={id => setWebsiteId(String(id))}
        />
        <Checkbox isSelected={downloads} onChange={setDownloads}>
          Include downloads
        </Checkbox>
        <Button variant="primary" isDisabled={!websiteId || isFetching} onPress={applyLayout}>
          <Icon>
            <LayoutDashboard />
          </Icon>
          {hasContent ? 'Append rows' : 'Use layout'}
        </Button>
        {hasContent && (
          <Button variant="quiet" onPress={() => setExpanded(false)}>
            Close
          </Button>
        )}
        {error && <Text color="muted">Saved funnels unavailable</Text>}
      </Row>
    </Panel>
  );
}
