import { Stroke, Style, Fill} from 'ol/style';
import Feature from 'ol/Feature';
import { extend as extendExtent, createEmpty as createEmptyExtent, getCenter as getExtentCenter } from 'ol/extent';
import Circle from 'ol/geom/Circle';
import { Pointer as PointerInteraction } from 'ol/interaction';



// Функция для создания описывающего круга
export function createBoundingCircle(source) {
  // Получаем массив всех фигур и создаем новый массив всех фигур, имеющих геометрию
  let features = source.getFeatures().filter(f => f.getGeometry());
  // Если фигур не создано, вернуть null
  if (!features.length) return null;
  // Создание пустой границы прямоугольной области 
  // overallExtent = [minX, minY, maxX, maxY]
  let overallExtent = createEmptyExtent();
  // Для каждой фигуры из массива возвращается граница области (на первом элементе пустая), 
  // для геометрии каждой фигуры граница расширяется и возвращается в overallExtent
  features.forEach(f => extendExtent(overallExtent, f.getGeometry().getExtent()));
  //  Вычисляется центр границы области: center = [centerX, centerY]
  // centerX = (minX + maxX) / 2
  // centerY = (minY + maxY) / 2
  let center = getExtentCenter(overallExtent);
  // maxX - centerX, dx = горизонтальное расстояние от центра до правого края границы.
  let dx = overallExtent[2] - center[0];
  // maxY - centerY, dy = вертикальное расстояние от центра до правого края границы.
  let dy = overallExtent[3] - center[1];
  // Длина диагонали от центра до дальнего угла границы
  let radius = Math.sqrt(dx*dx + dy*dy);
  // Создать окружность
  let boundingCircle = new Feature(new Circle(center, radius));
  // Применение функции стиля для круга
  boundingCircle.setStyle(styleFunctionCircle);

  return boundingCircle;
}
// Функция перемещения по карте описывающего круга мышью
export function dragBoundingCircle(map, boundingCircle, layer) {
  // Проверка на пустой круг
  if (!boundingCircle) return;

  // Новый класс DragCircleInteraction, наследуемый от стандартного класса OpenLayers PointerInteraction
  class DragCircleInteraction extends PointerInteraction {
    constructor() {
      super({
        // Событие: Мышь нажата
        handleDownEvent: DragCircleInteraction.handleDownEvent,
        // Событие: Мышь перетаскивает
        handleDragEvent: DragCircleInteraction.handleDragEvent,
        // Событие: Мышь отпущена
        handleUpEvent: DragCircleInteraction.handleUpEvent,
      });
      // Начальные координаты старта перемещения
      this.coordinate_ = null;
      // Фигура, которую перемещают
      this.feature_ = null;
    }

    static handleDownEvent(evt) {
      // Получаем карту из события
      const map = evt.map;
      // Сравниваем, какая фигура находится под курсором
      const feature = map.forEachFeatureAtPixel(evt.pixel, f => f);
      // Если фигура circleFeature
      if (feature === boundingCircle) {
        // Присваиваем координаты клика и фигуру внутренним переменным
        this.coordinate_ = evt.coordinate;
        this.feature_ = feature;
        // Начинается следующее событие Drag
        return true;
      }
      // Иначе следующее событие не начнется
      return false;
    }

    static handleDragEvent(evt) {
      // Вычисляем смещение по X и Y от предыдущей позиции
      const dx = evt.coordinate[0] - this.coordinate_[0];
      const dy = evt.coordinate[1] - this.coordinate_[1];
      // Получаем геометрию и центр перетаскиваемой фигуры
      const geom = this.feature_.getGeometry();
      const center = geom.getCenter();
      // Перемещаем центр круга на новое место, прибавляя смещение dx, dy
      geom.setCenter([center[0] + dx, center[1] + dy]);
      // Обновляем this.coordinate_ на текущее положение
      this.coordinate_ = evt.coordinate;
      // Перерисовываем слой
      layer.changed();
    }

    static handleUpEvent() {
      // Обнуляем координаты и фигуру
      this.coordinate_ = null;
      this.feature_ = null;
      // Событие завершено
      return false;
    }
  }
  // Экземпляр класса
  const dragCircle = new DragCircleInteraction();
  // Добавление экземпляра на карту
  map.addInteraction(dragCircle);
}

export const styleFunctionCircle = function (feature) {
  return new Style({
    stroke: new Stroke({
      color: 'rgba(255, 0, 0, 1)',
      width: 2.5 * window.devicePixelRatio,
      lineCap: 'round',
      lineJoin: 'round',
    }),
    fill: new Fill({
      color: 'rgba(255, 0, 0, 0.06)'
    }),
  });
};

// Функция маски
export function createCircleMask(zonesLayer, boundingCircle) {
  if (!zonesLayer || !boundingCircle) return;
  // Событие prerender обеспечивает работу маски над слоем до того, как слой отриосван на canvas
  zonesLayer.on('prerender', e => {
    // Получаем CanvasRenderingContext2D, на котором OpenLayers рисует слой
    const ctx = e.context;
    // Геометрия круга
    const geom = boundingCircle.getGeometry();
    // Координаты центра круга 
    const center = geom.getCenter();
    // Координаты радиуса
    const radius = geom.getRadius();
    // Вся информация о кадре (центр карты, масштаб, разрешение, и т.д.)
    const frame = e.frameState;
    // Соотношение физических пикселей экрана и логических
    const pixelRatio = frame.pixelRatio || 1;
    // px, py — координаты центра круга в пикселях на экране, pr — радиус в пикселях.
    // (Смещение круга от центра карты по X(Y) / разрешение кадра + половина размера канваса, чтобы сдвинуть в систему координат канваса) * пиксельное соотношение
    const px = ((center[0] - frame.viewState.center[0]) / frame.viewState.resolution + frame.size[0] / 2) * pixelRatio;
    const py = ((frame.viewState.center[1] - center[1]) / frame.viewState.resolution + frame.size[1] / 2) * pixelRatio;
    // (Радиус в проекционных координатах / разрешение кадра) * пиксельное соотношение
    const pr = (radius / frame.viewState.resolution) * pixelRatio;
    // Сохраняем текущее состояние
    ctx.save();
    // Создаём путь в виде круга и обрезаем контекст по этой форме
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, 2 * Math.PI);
    ctx.clip();
  });
  // После того как слой отрисован, на событии postrender возвращается сохранённое состояние контекста, без обрезки
  zonesLayer.on('postrender', e => {
    e.context.restore();
  });
  // Обновление слоя
  zonesLayer.changed();
}
