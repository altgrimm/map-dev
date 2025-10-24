import GeoJSON from 'ol/format/GeoJSON';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Stroke, Style } from 'ol/style';

export const styleFunctionFlight = function (feature) {
  return new Style({
    stroke: new Stroke({
      color: 'red',
      width: 2,
    }),
  });
};


export function createFlightLayer(geojson) {
  let vectorSource = new VectorSource({
    features: new GeoJSON().readFeatures(geojson, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }),
  });

  return new VectorLayer({
    source: vectorSource,
    style: styleFunctionFlight,
    className: 'flight-layer',
    declutter: true,
  });
};
