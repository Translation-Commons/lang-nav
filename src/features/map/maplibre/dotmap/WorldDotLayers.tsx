import type { FeatureCollection, Point } from 'geojson';
import type { CircleLayerSpecification } from 'maplibre-gl';
import { Layer, Source } from 'react-map-gl/maplibre';

import type { DotUnderlay } from './dotMapTypes';
import { DOT_INDEX_PROPERTY, zoomedRadius } from './dotPaint';

const SOURCE_ID = 'world-dots';
export const DOTS_LAYER_ID = 'world-dots';
const HIGHLIGHT_LAYER_ID = 'world-dots-highlight';

type Props = {
  dots: FeatureCollection<Point>;
  dotPaint: CircleLayerSpecification['paint'];
  dotLayout?: CircleLayerSpecification['layout'];
  underlays: DotUnderlay[];
  highlightIndex?: number;
  highlightColor: string;
};

function WorldDotLayers({
  dots,
  dotPaint,
  dotLayout,
  underlays,
  highlightIndex,
  highlightColor,
}: Props) {
  return (
    <Source id={SOURCE_ID} type="geojson" data={dots}>
      {underlays.map((u) => (
        <Layer
          key={u.id}
          id={`world-dots-under-${u.id}`}
          type="circle"
          {...(u.filter ? { filter: u.filter } : {})}
          paint={u.paint}
        />
      ))}
      <Layer id={DOTS_LAYER_ID} type="circle" layout={dotLayout} paint={dotPaint} />
      <Layer
        id={HIGHLIGHT_LAYER_ID}
        type="circle"
        filter={['==', ['get', DOT_INDEX_PROPERTY], highlightIndex ?? -1]}
        paint={{
          'circle-color': 'transparent',
          'circle-radius': zoomedRadius(7),
          'circle-stroke-color': highlightColor,
          'circle-stroke-width': 1.5,
        }}
      />
    </Source>
  );
}

export default WorldDotLayers;
