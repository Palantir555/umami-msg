import { useQuery } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { REALTIME_INTERVAL } from '@/lib/constants';
import { BoardLive, RefreshStatus } from './BoardLive';

function Card({ load }: { load: () => Promise<number> }) {
  const { data } = useQuery({ queryKey: ['websites:metrics'], queryFn: load });
  useQuery({ queryKey: ['realtime'], queryFn: async () => 0 });
  return <div>{data}</div>;
}

function mount(load: () => Promise<number>) {
  return render(
    <BoardLive>
      <RefreshStatus />
      <Card load={load} />
    </BoardLive>,
  );
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

test('zero traffic is live, an individual failure changes status and later data recovers', async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce(0)
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockResolvedValue(17);
  const { unmount } = mount(load);
  expect(screen.getByRole('status')).toHaveTextContent('Connecting');
  await advance(1100);
  expect(screen.getByText('0')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Live');
  await advance(REALTIME_INTERVAL);
  expect(screen.getByRole('status')).toHaveTextContent('Refresh failed');
  await advance(REALTIME_INTERVAL);
  expect(screen.getByText('17')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Live');
  unmount();
  await advance(2 * REALTIME_INTERVAL);
  expect(load).toHaveBeenCalledTimes(3);
});

test('one stalled card makes the whole board stale even if other requests succeed', async () => {
  mount(
    vi
      .fn()
      .mockResolvedValueOnce(0)
      .mockImplementation(() => new Promise(() => {})),
  );
  await advance(2 * REALTIME_INTERVAL + 1100);
  expect(screen.getByRole('status')).toHaveTextContent('Delayed');
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await advance(1100);
  expect(screen.getByRole('status')).toHaveTextContent('Offline');
});
