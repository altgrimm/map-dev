import { Graticule } from 'ol';
import { Text } from 'ol/style';

export default function createGraticule() {
  return new Graticule({
    showLabels: true,
    lonLabelStyle: new Text({
      font: 'bold 16px Calibri,sans-serif',
      backgroundFill: false,
      textBaseline: 'bottom',
    }),
    latLabelStyle: new Text({
      font: 'bold 16px Calibri,sans-serif',
      backgroundFill: false,
      textAlign: 'end',
    }),
  });
};
