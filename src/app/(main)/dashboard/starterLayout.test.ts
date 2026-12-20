import { expect, test } from 'vitest';
import { starterLayout } from './starterLayout';

test('builds a single-site dashboard with two editable saved funnels and no shared column IDs', () => {
  const { rows } = starterLayout('site', [{ id: 'one' }, { id: 'two' }, { id: 'three' }]);
  const columns = rows.flatMap(row => row.columns);
  expect(new Set(columns.map(column => column.id)).size).toBe(columns.length);
  expect(columns.every(column => column.component.entityId === 'site')).toBe(true);
  expect(rows[1].columns.map(column => column.component.type)).toEqual([
    'WorldMap',
    'MetricsTable',
  ]);
  expect(rows[1].columns[1].component.props.type).toBe('path');
  expect(
    columns
      .filter(column => column.component.type === 'Funnel')
      .map(column => column.component.props.reportId),
  ).toEqual(['one', 'two']);
});

test('does not insert disconnected funnels for a site without any', () => {
  const { rows } = starterLayout('site', []);
  expect(rows.flatMap(row => row.columns).some(column => column.component.type === 'Funnel')).toBe(
    false,
  );
});

test('can include download clicks alongside the map and pages without displacing funnels', () => {
  const { rows } = starterLayout('site', [{ id: 'one' }, { id: 'two' }], true);
  expect(rows[1].columns.map(column => column.component.type)).toEqual([
    'WorldMap',
    'Downloads',
    'MetricsTable',
  ]);
  expect(rows[1].columns.reduce((sum, column) => sum + column.size, 0)).toBe(100);
  expect(rows[1].columns[1].component).toMatchObject({
    entityId: 'site',
    props: { downloadEvent: 'Download', fileProperty: 'file' },
  });
  expect(rows[2].columns.map(column => column.component.type)).toEqual([
    'Funnel',
    'Funnel',
    'MetricsTable',
  ]);
});
