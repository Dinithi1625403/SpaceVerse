// Keep bundled discovery examples and image credits together for local sample content.
import type { ImageSourcePropType } from 'react-native';
export type Discovery = { id: number; title: string; category: string; description: string; image: ImageSourcePropType; credit: string };
// Temporary local content. Replace the data source when the news API lesson begins.
export const sampleDiscoveries: Discovery[] = [
 { id: 1, title: 'Saturn, a world of rings', category: 'SOLAR SYSTEM', description: 'Look beyond the familiar silhouette. Saturn is a gas giant surrounded by rings made of countless pieces of ice and rock. This Cassini view offers a moment to appreciate the scale and quiet beauty of our solar system.', image: require('../../../../assets/images/saturn.jpg'), credit: 'NASA/JPL/Space Science Institute ? PIA11141' },
 { id: 2, title: 'Our pale blue home', category: 'EARTH & EXPLORATION', description: 'From space, Earth becomes a shared home: an ocean world wrapped in a thin atmosphere. Exploring our planet from above helps us understand the systems that make life possible.', image: require('../../../../assets/images/earth.jpg'), credit: 'NASA/JPL-Caltech/Space Science Institute ? PIA18033' },
];
