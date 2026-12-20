import type { BoardColumn } from '@/lib/types';
import styles from './Board.module.css';
import { BoardViewColumn } from './BoardViewColumn';

export function BoardViewRow({
  columns,
  height,
  showEntityBadges = true,
}: {
  columns: BoardColumn[];
  height?: number;
  showEntityBadges?: boolean;
}) {
  return (
    <div className={styles.row}>
      {columns.map(column => (
        <div key={column.id} className={styles.cell} style={{ flexGrow: column.size ?? 1, height }}>
          <BoardViewColumn component={column.component} showEntityBadge={showEntityBadges} />
        </div>
      ))}
    </div>
  );
}
