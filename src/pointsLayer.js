import GeoJSON from 'ol/format/GeoJSON';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Stroke, Style, Text, Fill, Circle as CircleStyle } from 'ol/style';


export const styleFunctionPoints = function (feature) {
  return new Style({
    image: new CircleStyle({
      radius: 4,               // радиус точки
      fill: new Fill({ color: 'rgba(0, 0, 0, 1)' }),   // цвет заливки точки
      stroke: new Stroke({ color: 'white', width: 2 }), // обводка
    }),
    text: new Text({
      font: 'bold 12px Arial',
      fill: new Fill({ color: 'black' }),
      stroke: new Stroke({ color: 'white', width: 2 }),
      text: feature.get('name') || '',
      offsetY: -15,  // смещаем текст над точкой
      overflow: true,
    }),
  });
};

export function createPointsLayer(geojson) {
  let vectorSource = new VectorSource({
    features: new GeoJSON().readFeatures(geojson, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }),
  });

  return new VectorLayer({
    source: vectorSource,
    style: styleFunctionPoints,
    className: 'points-layer',
    declutter: true,
  });
};
