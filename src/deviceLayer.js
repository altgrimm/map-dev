import { Feature } from 'ol';
import { Point } from 'ol/geom';
import VectorLayer from 'ol/layer/Vector';
import { fromLonLat } from 'ol/proj';
import VectorSource from 'ol/source/Vector';
import Icon from 'ol/style/Icon';
import Style from 'ol/style/Style';

import icon from '../res/satellite-dish.png';



/** Создание векторного объекта на карте для каждого измерительного пункта из списка */
function createFeatures(deviceList) {
  return deviceList.map(function (device) {
    return new Feature({
      // Каждый объект является точкой
      geometry: new Point(fromLonLat([device.lon, device.lat]))
    })
  });
};

/** Создание слоя, на котором содержатся измерительные пункты*/
export default function createVectorLayer(deviceList) {
  return new VectorLayer({
    source: new VectorSource({
      features: createFeatures(deviceList)
    }),
    style: new Style({
      image: new Icon({
        src: icon,
        scale: 0.05
      })
    }),
    zIndex: 1
  });
}
