import GeoJSON from 'ol/format/GeoJSON';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Stroke, Style, Text, Fill} from 'ol/style';

export let options = {
  repeat: 500,
  text: true,
};

export const styleFunctionZones = function (feature) {
  return new Style({
    stroke: new Stroke({
      color: 'rgba(0, 0, 0, 1)',
      // color: feature.get('stroke'),
      width: 1 * window.devicePixelRatio
    }),
    text: options.text ? new Text({
      text: String(feature.get('level-value')),
      font: 'bold 9px sans-serif',
      // placement: 'line',
      textAlign: 'center',
      textBaseline: 'middle',
      // maxAngle: 0.01,
      scale: 1.7,
      // offsetY: -8,
      offsetX: 0,
      offsetY: 0,
      backgroundFill: new Fill({color: 'rgba(255, 255, 255, 0.8)'}),
      // fill: new Fill({color: feature.get('stroke')}),
      fill: new Fill({color: 'rgba(0, 0, 0, 1)'}),
    }) : undefined
  });
};


export function createZonesLayer(geojson) {
  // Создание источника слоя
  let vectorSource = new VectorSource({
    // Фигуры для отрисовки считываются из error-zones.geojson, координаты конвертируются из EPSG:4326 (lon/lat) в EPSG:3857 (WebMercator)
    features: new GeoJSON().readFeatures(geojson, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857'
    }),
  });
  // Создается слой на основе источника Source и со стилем styleFunctionZones
  let zonesLayer = new VectorLayer({
    source: vectorSource,
    style: styleFunctionZones,
  });
  // Возвращает в index.js слой
  return zonesLayer;
}
