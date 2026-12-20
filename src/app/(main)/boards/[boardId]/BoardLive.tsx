import {
  type Query,
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
import { type ReactNode, useEffect, useState } from 'react';
import { BoardClock } from '@/components/hooks/useDateRange';
import { REALTIME_INTERVAL } from '@/lib/constants';
import styles from './Board.module.css';

function isMetadata(query: Query) {
  const name = String(query.queryKey[0]);
  return ['website', 'pixel', 'link', 'login'].includes(name) || name.endsWith(':definition');
}

function getRefreshState(queries: Query[], now: number, online: boolean) {
  const active = queries.filter(query => query.isActive());
  if (!online) return { status: 'Offline' };
  if (active.some(q => q.state.status === 'error')) return { status: 'Refresh failed' };
  const analytics = active.filter(query => !isMetadata(query));
  if (!analytics.length || analytics.some(q => !q.state.dataUpdatedAt))
    return { status: 'Connecting' };
  const last = Math.min(...analytics.map(q => q.state.dataUpdatedAt));
  return now - last > REALTIME_INTERVAL * 2 ? { status: 'Delayed' } : { status: 'Live', last };
}

export function RefreshStatus() {
  const client = useQueryClient();
  const [status, setStatus] = useState('Connecting');
  const [updated, setUpdated] = useState('');

  useEffect(() => {
    const cache = client.getQueryCache();
    function check() {
      const queries = cache.getAll();
      const { status, last } = getRefreshState(queries, Date.now(), navigator.onLine);
      setStatus(status);
      if (last) setUpdated(new Date(last).toLocaleTimeString());
    }
    check();
    const timer = setInterval(check, 1000);
    window.addEventListener('offline', check);
    window.addEventListener('online', check);
    return () => {
      clearInterval(timer);
      window.removeEventListener('offline', check);
      window.removeEventListener('online', check);
    };
  }, [client]);

  return (
    <div className={styles.status} title={`Refresh every ${REALTIME_INTERVAL / 1000}s`}>
      <span role="status" data-live={status === 'Live'}>
        {status}
      </span>
      {updated && <small>Updated {updated}</small>}
    </div>
  );
}

export function BoardLive({ children }: { children: ReactNode }) {
  // Scope polling to the visible cards. In particular, never reload the board or an open editor.
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: REALTIME_INTERVAL,
            refetchInterval: query =>
              isMetadata(query) && query.state.status === 'success' ? 60000 : REALTIME_INTERVAL,
            refetchIntervalInBackground: true,
          },
        },
      }),
  );
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60000));
  useEffect(() => {
    const timer = setInterval(() => setMinute(Math.floor(Date.now() / 60000)), REALTIME_INTERVAL);
    return () => clearInterval(timer);
  }, []);
  return (
    <QueryClientProvider client={client}>
      <BoardClock.Provider value={minute}>{children}</BoardClock.Provider>
    </QueryClientProvider>
  );
}
