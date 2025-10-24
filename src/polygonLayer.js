import GeoJSON from 'ol/format/GeoJSON';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Stroke, Style, Text, Fill} from 'ol/style';

export const styleFunctionPolygon = function (feature) {
      return new Style({
        stroke: new Stroke({
            color: 'rgba(21, 255, 0, 1)',  
            width: 2
        }),
        fill: new Fill({
            color: 'rgba(21, 255, 0, 1)' // Заливка внутри полигона
        }),
        text: new Text({
          fill: new Fill({ color: 'black' }),
          stroke: new Stroke({ color: 'white', width: 2 }),
          text: feature.get('name') || '',
          offsetY: -15,  // смещаем текст над точкой
          overflow: true
        })
    });
};


export function createPolygonLayer(geojson) {
  let vectorSource = new VectorSource({
    features: new GeoJSON().readFeatures(geojson, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }),
  });

  return new VectorLayer({
    source: vectorSource,
    style: styleFunctionPolygon,
    className: 'polygon-layer',
    declutter: true,
  });
};
