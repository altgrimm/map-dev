import Map from 'ol/Map';
import View from 'ol/View'; 
import TileLayer from 'ol/layer/Tile';
import Feature from 'ol/Feature';
import LineString from 'ol/geom/LineString';
import { MousePosition, ScaleLine } from 'ol/control';
import { format } from 'ol/coordinate';
import { Stroke, Style, Text, Fill} from 'ol/style';
import Pickr from '@simonwep/pickr';
import '@simonwep/pickr/dist/themes/monolith.min.css';
import Zoom from 'ol/control/Zoom';

import createGraticule from './graticule.js';
import createDeviceLayer from './deviceLayer.js';
import { createZonesLayer, options,  } from './errorZonesLayer.js';
import { createPolygonLayer, styleFunctionPolygon } from './polygonLayer.js';
import { createFlightLayer, styleFunctionFlight } from './flightLayer.js';
import { createBoundingCircle, dragBoundingCircle, createCircleMask } from './maskCircle.js';

import { createPointsLayer } from './pointsLayer.js';


export default class GeoMap {
    constructor(mapSettings) {
        this.view = new View({           // Начальная область отображения 
            center: mapSettings.center,
            zoom: mapSettings.zoom, 
            // resolution: scaleToResolution(targetScale), 
        });
        // Две подложки для карты
        this.tileLayerSourceObj = mapSettings.tileLayerSourceObj;
        // Новый слой с выбором подложек
        this.tileLayer = new TileLayer({ source: this.tileLayerSourceObj[mapSettings.tileLayer] });
        this.zonesLayer = createZonesLayer(mapSettings.zonesData); 

        this.boundingCircle = createBoundingCircle(this.zonesLayer.getSource());
        this.zonesLayer.getSource().addFeature(this.boundingCircle)

        createCircleMask(this.zonesLayer, this.boundingCircle);

        this.polygonLayer = createPolygonLayer(mapSettings.polygonData);   // Слой полигона
        this.flightLayer = createFlightLayer(mapSettings.flightData);      // Слой зоны полёта
        this.pointsLayer = createPointsLayer(mapSettings.pointsData);      

        // ОБЪЕДИНИТЬ ВСЕ СТИЛИ В ОДНУ ФУНКЦИЮ styleFunction
        // this.styleFunctionZones = styleFunctionZones
        this.styleFunctionPolygon = styleFunctionPolygon
        this.styleFunctionFlight = styleFunctionFlight
        // Изначальный радиус круга
        this.baseRadius = this.boundingCircle.getGeometry().getRadius();


        this.options = options
        // Default режим Создать точку/полигон
        this.mode = 'point';
        // 
        this.coordinates = [];

        //  Масштабная линейка
        this.scaleLine = new ScaleLine({
            units: 'metric',      // 'metric', 'imperial', 'nautical' или 'us'
            bar: true,            // рисует линейку в виде полосы
            steps: 4,             // количество делений на линейке
            text: true,           // показывать подписи с расстояниями
            minWidth: 100         // минимальная ширина линейки в пикселях
        });

        // Указатель координат мыши
        this.mousePosition = new MousePosition({
            projection: 'EPSG:4326', //
            coordinateFormat: coordinate => format(coordinate, 'Lat: {y} | Lon: {x}', 6)
        });
        // id масштабной линейки
        this.scaleLine.element.id = 'custom-scaleline';
        // id указателя
        this.mousePosition.element.id = 'custom-mouse-pos';

        this.map = new Map({    // Инициализация карты
            target: 'map',          // id карты в index.html
            renderer: 'canvas',           
            // Добавление слоев на карту
            layers: [this.tileLayer, createDeviceLayer(mapSettings.devices), 
                        this.polygonLayer, this.flightLayer, createGraticule(), this.zonesLayer, this.pointsLayer],
            view: this.view,    // Добавление начльной области отображения      
            controls: [this.scaleLine, this.mousePosition, new Zoom()]
        });  

        // overlay с HTML-контейнером wrapper и стилем OpenLayers для контрола mouse-position
        // (он перезаписывает стиль custom-mouse-position), для дальнейшего их скрытия по нажатию клавиши h
        this.overlay = document.querySelectorAll('.wrapper, .ol-mouse-position'),
        this.setInitialVisibility();                            // Вызов метода из класса
        this.initLayerSwitcher();                               // Инициализация переключателя слоев
        this.initTileSourceSwitcher();                          // Инициализация переключателя подложки карты
        this.initLineLabelsToggle('show-numbers-checkbox');     // Checkbox Показать|скрыть числа
        // this.initMapClick();                                    // Инициализация обработчика нажатий на карте
        // this.initModeButton('mode-button');                     // Инициализация переключателя режимов кнопки Создать точку/полигон
        this.initRadiusControl('radius-slider');
        this.dragBoundingCircle();
        this.initKeyListeners('custom-mouse-pos');
        this.initColorPicker('color-picker');
    }
    // Установить начальную видимость слоев
    setInitialVisibility() {
        this.zonesLayer.setVisible(true);
        this.polygonLayer.setVisible(false);
        this.flightLayer.setVisible(false);
        this.pointsLayer.setVisible(false);
    }
    // Переключение слоев
    initLayerSwitcher() {
        let layerSelect = document.getElementById('layer-select'); // id элемента в HTML
        // 
        if (!layerSelect) return;
        // 
        layerSelect.addEventListener('change', () => {
            let value = layerSelect.value;      
            // Идентификация слоев
            const layersMap = {
                'error-zones': [this.zonesLayer],
                'polygon': [this.polygonLayer],
                'flight-zone': [this.flightLayer],
                'points': [this.pointsLayer],
                'all': [this.zonesLayer, this.polygonLayer, this.flightLayer, this.pointsLayer],
                'none': []
            };    
            // Скрыть все слои
            [this.zonesLayer, this.polygonLayer, this.flightLayer, this.pointsLayer].forEach(layer => layer.setVisible(false));
            // Отобразить нужный слой
            layersMap[value]?.forEach(layer => layer.setVisible(true));
        });
    }
    // Переключение подложки карты
    initTileSourceSwitcher() {
        // 
        let mapSourceSelect = document.getElementById('map-source-select');

        if (!mapSourceSelect) return;

        mapSourceSelect.addEventListener('change', () => {
            let selectedSource = mapSourceSelect.value;
            let newSource = this.tileLayerSourceObj[selectedSource];
            if (newSource) {
                this.tileLayer.setSource(newSource);
            }
        });
    }
    // Переключение checkbox Показать|скрыть числа
    initLineLabelsToggle(checkboxId) {
        let checkbox = document.getElementById(checkboxId);
        // Начальное состояние
        this.showLineLabels = checkbox.checked;
        // Событие изменения состояния
        checkbox.addEventListener('change', () => {
            this.options.text = !this.options.text;
            // НУЖНО СДЕЛАТЬ ДЛЯ ВСЕХ СЛОЕВ
            this.zonesLayer.setStyle(this.styleFunctionZones.bind(this));
        });
    }
    // Инициализация кнопки переключения режима
    // initModeButton(buttonId) {
    //     const btn = document.getElementById(buttonId);
    //     // // Установим начальное значение режима и текста кнопки
    //     // btn.textContent = this.mode === 'point' ? 'Создать точку' : 'Создать полигон';
    //     btn.addEventListener('click', () => {
    //         // Переключение режимов
    //         this.mode = this.mode === 'point' ? 'polygon' : 'point';
    //         // Переключение текста
    //         btn.textContent = this.mode === 'point' ? 'Создать точку' : 'Создать полигон';
    //     // console.log('Режим:', this.mode);
    //     });
    // }
    // // Инициализация кнопки завершения отрисовки полигона
    // initFinishPolygonButton(buttonId) {
    //     let btn = document.getElementById(buttonId);
    //     btn.addEventListener('click', () => {
    //         this.finishPolygon();
    //     });
    // }
    // Метод для добавления точки
    // addPoint(coordinate) {
    //     // Добавляем точку в массив координат класса
    //     this.coordinates.push(coordinate);
    //     // Запрашиваем подпись у пользователя
    //     const name = prompt("Введите подпись для точки:", "");
    //     // Создаем новую фигуру
    //     const pointFeature = new Feature({
    //         // Создаем точку по координатам
    //         geometry: new Point(coordinate),
    //         name: name
    //     });
    //     if (name === null) return; // Можно отменить ввод названия точки
    //     // Добавляем точку на слой полигонов
    //     this.polygonLayer.getSource().addFeature(pointFeature);
    //     // Очищение массива координат
    //     // coordinates = [];
    // }
    // addPolygonVertex(coordinate) {
    //     // 
    //     this.coordinates.push(coordinate);

    //     let lineFeature = new Feature({
    //         geometry: new LineString(this.coordinates),
    //         name: ''
    //     });
    //     // 
    //     this.polygonLayer.getSource().addFeature(lineFeature);
    // }
    // // Функция завершения отрисовки полигона
    // finishPolygon() {
    //     if (this.coordinates.length < 3) {
    //         alert('Нужно минимум 3 точки для полигона!');
    //         return;
    //     }
    //     // Замыкаем полигон (первая точка в конец)
    //     let polygonCoords = [...this.coordinates, this.coordinates[0]];

    //     let polygonFeature = new Feature({
    //         geometry: new Polygon([polygonCoords])
    //     });

    //     // Чистим временную линию и рисуем готовый полигон
    //     this.polygonLayer.getSource().clear();
    //     this.polygonLayer.getSource().addFeature(polygonFeature);

    //     // Сбрасываем массив
    //     this.coordinates = [];
    //     }

    // Привязка клика мыши на карте
    // initMapClick() {
    //     this.map.on('click', (evt) => {
    //     // Получаем координаты клика на карте в проекции EPSG:3857
    //     let coordinate = evt.coordinate;
    //     // Нужно сделать переключатель кнопкой Создать точку\создать полигон
    //     if (this.mode === 'point') {
    //         // Добавляем точку
    //         this.addPoint(coordinate);
    //         // 
    //     } else if (this.mode === 'polygon') {
    //         // 
    //         this.addPolygonVertex(coordinate);
    //     }});
    // }
    initRadiusControl(radiusControlId) {
        let radiusControl = document.getElementById(radiusControlId);
        radiusControl.addEventListener('input', e => {
          // Конвертирование текущего значения слайдера во float
            const scale = parseFloat(e.target.value);
            if (!this.boundingCircle) return;
            // Берем геометрию круга
            let geom = this.boundingCircle.getGeometry();
            // Меняем радиус круга, умножая его на коэффициент
            geom.setRadius(this.baseRadius * scale);
            //
            this.boundingCircle.getGeometry().setRadius(this.baseRadius * scale);
            // Перерисовка слоя
            this.zonesLayer.changed();
        });
    }
    dragBoundingCircle() {
        dragBoundingCircle(this.map, this.boundingCircle, this.zonesLayer);
        // Меняем курсор при наведении на круг
        this.map.on('pointermove', evt => {
            let feature = this.map.forEachFeatureAtPixel(evt.pixel, f => f);
            if (feature === this.boundingCircle) {
            this.map.getTargetElement().style.cursor = 'pointer';
            } else {
            this.map.getTargetElement().style.cursor = '';
            }
        });
    }

    initKeyListeners(mousePosId) {
        let mousePos = document.getElementById(mousePosId);
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyH') {
                this.overlay.forEach(elem => {
                    elem.hidden = !elem.hidden;
                });                
                mousePos.hidden = !mousePos.hidden;
            }
        });
    }


    initColorPicker(colorPickerId) {     
            let colorPicker = document.getElementById(colorPickerId);
            console.log(colorPicker)
            this.pickr = new Pickr({
                el: colorPicker,
                theme: 'monolith',
                default: '#000000', 
                showAlways: false,
                closeWithKey: 'Escape',

                components: { 
                    preview: true, 
                    opacity: true, 
                    hue: true,

                    interaction: { hex: true, rgba: true, input: true, clear: true, save: true }
                }           
            })  
        
            this.pickr.on('init', instance => {
                
            });
        //     // Grab actual input-element
        //     const {result} = instance.getRoot().interaction;
        //     // Listen to any key-events
        //     result.addEventListener('keydown', e => {
        //         // Detect whever the user pressed "Enter" on their keyboard
        //         if (e.key === 'Enter') {
        //             instance.applyColor(); // Save the currently selected color
        //             instance.hide(); // Hide modal
        //         }
        //     }, {capture: true});
        // });
    }


   
}
