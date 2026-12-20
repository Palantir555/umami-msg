import { Column, type ColumnProps, FloatingTooltip, useTheme } from '@umami/react-zen';
import { useMemo, useState } from 'react';
import { ComposableMap, Geographies, Geography, Graticule, ZoomableGroup } from 'react-simple-maps';
import {
  useCountryNames,
  useLocale,
  useMessages,
  useWebsiteMetricsQuery,
} from '@/components/hooks';
import { Minus, Plus, RotateCcw } from '@/components/icons';
import { ISO_COUNTRIES, MAP_FILE } from '@/lib/constants';
import { formatLongNumber } from '@/lib/format';
import styles from './WorldMap.module.css';

export interface WorldMapProps extends ColumnProps {
  websiteId?: string;
  data?: { x: string; y: number }[];
}

const home = { coordinates: [0, 13] as [number, number], zoom: 1 };
const maxZoom = 6;
const palettes = {
  light: ['#b2e8ec', '#73d0dd', '#40b0d7', '#3586d4', '#455acb', '#42359e'],
  dark: ['#3f438b', '#505fbd', '#5289e6', '#56b4ed', '#66d5df', '#93f2dc'],
};

export function WorldMap({ websiteId, data, ...props }: WorldMapProps) {
  const [hover, setHover] = useState<string>();
  const [position, setPosition] = useState(home);
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const palette = dark ? palettes.dark : palettes.light;
  const { locale } = useLocale();
  const { t, labels } = useMessages();
  const { countryNames } = useCountryNames(locale);
  const { data: mapData } = useWebsiteMetricsQuery(websiteId, { type: 'country' });
  const counts = useMemo(
    () => new Map((data ?? mapData ?? []).map(({ x, y }) => [x, Number(y)])),
    [data, mapData],
  );
  const peak = Math.max(0, ...counts.values());

  function fill(code: string) {
    const count = counts.get(code);
    if (!count) return dark ? '#343e52' : '#dfe6ef';
    // A square-root scale keeps smaller audiences visible next to a dominant country.
    return palette[Math.round(Math.sqrt(count / peak) * (palette.length - 1))];
  }

  return (
    <Column
      {...props}
      className={styles.map}
      style={{ background: dark ? '#161d2a' : '#f5f9fe', ...props.style }}
    >
      <ComposableMap
        width={800}
        height={368}
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 144 }}
        aria-label={t(labels.visitors)}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          maxZoom={maxZoom}
          filterZoomEvent={event => event.type !== 'wheel' || (event as WheelEvent).ctrlKey}
          onMoveEnd={({ coordinates, zoom }) => setPosition({ coordinates, zoom })}
        >
          <Graticule stroke={dark ? '#273145' : '#e5edf6'} strokeWidth={0.65} step={[20, 20]} />
          <Geographies geography={`${process.env.basePath || ''}${MAP_FILE}`}>
            {({ geographies }) =>
              geographies.map(geo => {
                const code = ISO_COUNTRIES[geo.id];
                if (code === 'AQ') return null;
                const name = countryNames[code] || t(labels.unknown);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={fill(code)}
                    stroke={dark ? '#161d2a' : '#fff'}
                    strokeWidth={0.8}
                    vectorEffect="non-scaling-stroke"
                    aria-label={`${name}: ${counts.get(code) || 0}`}
                    className={styles.geography}
                    onMouseEnter={() => setHover(code)}
                    onMouseLeave={() => setHover(undefined)}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      <div className={styles.tools}>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={position.zoom >= maxZoom}
          onClick={() => setPosition({ ...position, zoom: Math.min(maxZoom, position.zoom * 1.5) })}
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={position.zoom <= 1}
          onClick={() => setPosition({ ...position, zoom: Math.max(1, position.zoom / 1.5) })}
        >
          <Minus size={16} />
        </button>
        <button type="button" aria-label="Reset map" onClick={() => setPosition(home)}>
          <RotateCcw size={14} />
        </button>
      </div>
      <div className={styles.legend}>
        {t(labels.visitors)}
        {peak > 0 && (
          <>
            <span>1</span>
            <div>
              {palette.map(color => (
                <i key={color} style={{ background: color }} />
              ))}
            </div>
          </>
        )}
        <span>{formatLongNumber(peak)}</span>
      </div>
      {hover && (
        <FloatingTooltip>
          {countryNames[hover] || t(labels.unknown)} · {formatLongNumber(counts.get(hover) || 0)}{' '}
          {t(labels.visitors).toLocaleLowerCase(locale)}
        </FloatingTooltip>
      )}
    </Column>
  );
}
