import { Box, Button, Icon, Row } from '@umami/react-zen';
import { produce } from 'immer';
import { Fragment } from 'react';
import {
  Group,
  type GroupImperativeHandle,
  Panel as ResizablePanel,
  Separator,
} from 'react-resizable-panels';
import { v4 as uuid } from 'uuid';
import { useBoard } from '@/components/hooks';
import { ArrowDown, ArrowUp, Columns2, GripVertical, Trash2 } from '@/components/icons';
import type { BoardColumn as BoardColumnType, BoardComponentConfig } from '@/lib/types';
import styles from './Board.module.css';
import { BoardEditColumn } from './BoardEditColumn';
import {
  DEFAULT_ROW_HEIGHT,
  MAX_COLUMNS,
  MAX_ROW_HEIGHT,
  MIN_COLUMN_WIDTH,
  MIN_ROW_HEIGHT,
} from './boardConstants';

export function BoardEditRow({
  height,
  rowId,
  rowIndex,
  rowCount,
  columns,
  canEdit,
  onRemove,
  onMoveUp,
  onMoveDown,
  onRegisterRef,
}: {
  height?: number;
  rowId: string;
  rowIndex: number;
  rowCount: number;
  columns: BoardColumnType[];
  canEdit: boolean;
  onRemove: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onRegisterRef: (rowId: string, ref: GroupImperativeHandle | null) => void;
}) {
  const { board, updateBoard } = useBoard();
  const handleHeight = (height?: number) => {
    updateBoard({
      parameters: produce(board.parameters, draft => {
        draft.rows[rowIndex].height = height;
      }),
    });
  };

  const handleGroupRef = (ref: GroupImperativeHandle | null) => {
    onRegisterRef(rowId, ref);
  };

  const handleAddColumn = () => {
    updateBoard({
      parameters: produce(board.parameters, draft => {
        const row = draft.rows[rowIndex];
        for (const column of row.columns) delete column.size;
        row.columns.push({ id: uuid(), component: null });
      }),
    });
  };

  const handleRemoveColumn = (columnId: string) => {
    updateBoard({
      parameters: produce(board.parameters, draft => {
        const row = draft.rows.find(row => row.id === rowId);
        if (row) {
          row.columns = row.columns.filter(col => col.id !== columnId);
          for (const column of row.columns) delete column.size;
        }
      }),
    });
  };

  const handleSetComponent = (columnId: string, config: BoardComponentConfig | null) => {
    updateBoard({
      parameters: produce(board.parameters, draft => {
        const row = draft.rows.find(row => row.id === rowId);
        if (row) {
          const col = row.columns.find(col => col.id === columnId);
          if (col) {
            col.component = config;
          }
        }
      }),
    });
  };

  return (
    <Box marginBottom="6">
      {canEdit && (
        <Row alignItems="center" gap="2" paddingY="2" style={{ flexWrap: 'wrap' }}>
          <strong>Row {rowIndex + 1}</strong>
          <Button
            size="sm"
            variant="outline"
            onPress={handleAddColumn}
            isDisabled={columns.length >= MAX_COLUMNS}
          >
            <Icon>
              <Columns2 />
            </Icon>
            Add column
          </Button>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginInline: 'auto' }}>
            Height
            <input
              type="range"
              min={MIN_ROW_HEIGHT}
              max={MAX_ROW_HEIGHT}
              step="10"
              value={height ?? DEFAULT_ROW_HEIGHT}
              onChange={event => handleHeight(event.target.valueAsNumber)}
            />
            {height ? `${height} px` : 'Auto'}
          </label>
          {height && (
            <Button size="sm" variant="quiet" onPress={() => handleHeight()}>
              Auto
            </Button>
          )}
          <Button
            size="sm"
            aria-label="Move row up"
            variant="quiet"
            onPress={() => onMoveUp(rowId)}
            isDisabled={!rowIndex}
          >
            <Icon>
              <ArrowUp />
            </Icon>
          </Button>
          <Button
            size="sm"
            aria-label="Move row down"
            variant="quiet"
            onPress={() => onMoveDown(rowId)}
            isDisabled={rowIndex === rowCount - 1}
          >
            <Icon>
              <ArrowDown />
            </Icon>
          </Button>
          <Button size="sm" aria-label="Remove row" variant="quiet" onPress={() => onRemove(rowId)}>
            <Icon>
              <Trash2 />
            </Icon>
          </Button>
        </Row>
      )}
      <div style={{ overflowX: 'auto' }}>
        <Group
          key={columns.length}
          orientation="horizontal"
          groupRef={handleGroupRef}
          style={{
            height: height ?? DEFAULT_ROW_HEIGHT,
            minWidth: columns.length * (MIN_COLUMN_WIDTH + 20),
          }}
        >
          {columns?.map((column, index) => (
            <Fragment key={`${column.id}:${column.size ?? 'auto'}`}>
              <ResizablePanel
                id={column.id}
                minSize={MIN_COLUMN_WIDTH}
                defaultSize={column.size != null ? `${column.size}%` : undefined}
              >
                <BoardEditColumn
                  {...column}
                  canEdit={canEdit}
                  onRemove={handleRemoveColumn}
                  onSetComponent={handleSetComponent}
                  canRemove={columns.length > 1}
                />
              </ResizablePanel>
              {index < columns.length - 1 && (
                <Separator title="Drag to resize columns" className={styles.divider}>
                  <GripVertical size={18} />
                </Separator>
              )}
            </Fragment>
          ))}
        </Group>
      </div>
    </Box>
  );
}
