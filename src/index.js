import './style.css';
import 'ol/ol.css';
import '@simonwep/pickr/dist/themes/monolith.min.css';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import { fromLonLat } from 'ol/proj';

import GeoMap from './map.js';


// const polygonBtn = document.getElementById('plot-polygon-button');
// const deleteBtn = document.getElementById('delete-button');
// Checkbox Скрыть/показать значения на зонами равных точностей

// Слайдер "Частота", непонятно, что делает
// const range = document.getElementById('range');
// const rangeValue = document.getElementById('range-value');
// rangeValue.textContent = range.value;


// Загрузка данных об устройствах
const resp = await fetch('devices.json');
const settings = await resp.json();
// Загрузка данных для отрисовки слоев
const zonesData = await (await fetch('error-zones.geojson')).json();
const polygonData = await (await fetch('polygon.geojson')).json();
const flightData = await (await fetch('flight.geojson')).json();

const pointsData = await (await fetch('points.geojson')).json();

// function scaleToResolution(scale, projection = 'EPSG:3857', dpi = 96) {
//   const metersPerUnit = getProjection(projection).getMetersPerUnit();
//   return scale / (dpi * 39.37 * metersPerUnit);
// }
// const targetScale = 800000;

// 
const mapSettings = {
  center: fromLonLat([settings.center.lon, settings.center.lat]),
  // center: fromLonLat([46.235762, 48.310032]),
  zoom: 15,
  tileLayer: 'OSM',   // Слой подложки по-умолчанию
  tileLayerSourceObj: {
    OSM: new OSM(),
    SAT: new XYZ({
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    })
  },
  devices: settings.devices,
  zonesData,
  polygonData,
  flightData,
  pointsData

};
// 
const map = new GeoMap(mapSettings);

// let tileLayerSource = JSON.parse(localStorage.getItem('tile_layer_source')) || 'OSM';


// lineLabelsCheckbox.addEventListener('change', () => {
//   options.text = !options.text;
//   zonesLayer.setStyle(styleFunctionZones);
// });
// // //
// // range.addEventListener('input', () => {
// //   rangeValue.textContent = range.value;
// //   options.repeat = range.value
// //   zonesLayer.setStyle(styleFunctionZones);
// // });


// массив координат
// let coords = [];
// polygonBtn.addEventListener('click', () => {
//   if (coords.length < 3) {
//     alert("Нужно минимум 3 точки для полигона!");
//     return;
//   }
//   //Преобразуем lon/lat в координаты карты
//   const mapCoords = coords.map(coord => fromLonLat(coord));
//   // Замыкаем полигон
//   mapCoords.push(mapCoords[0]);
//   // 
//   const polygonFeature = new Feature({
//     geometry: new Polygon([mapCoords])
//   });
//   // Добавить полигон на слой
//   markerLayer.getSource().addFeature(polygonFeature);
//   coords = [];
// });


// let selectedFeature = null;
// // Удаление фигуры
// // Получаем фичу по клику
// // var feature = map.forEachFeatureAtPixel(evt.pixel, function(feature) {
// //   return feature;
// // }, {
// //   hitTolerance: 250 // расширение области поиска на 100 пикселей
// // });
// // if (feature) {
// //     // Если есть выделенная ранее фича, снимаем с неё выделение
// //     // Выделяем новую фичу
// //     selectedFeature = feature;
// //   }
// // });

// // var zonesSource = zonesLayer.getSource();
// // var features = zonesSource.getFeatures();
// // // 
// // features.forEach(function(feature, index) {
// //   // Установить id фигуры
// //   var newId = 'feature-' + index;
// //   // Добавить id фигуры
// //   feature.setId(newId);
// // });


// // Обработчик кнопки для удаления выделенной фигуры
// deleteBtn.addEventListener('click', function() {
//   const geom = selectedFeature.getGeometry();
//  if (geom.getType() === 'Circle') {
//     return;
//   }
//   zonesSource.removeFeature(selectedFeature);
//   selectedFeature = null;
// });
