export interface Room {
  name: string;
  elevation: number; // in meters relative to ground
  bounds: { x: number; y: number; w: number; h: number };
  color: string;
  gridColor: string;
}

export interface Item {
  id: string;
  name: string;
  weight: number;
  isEssential: boolean;
  x: number;
  y: number;
  color: string;
  description: string;
  whyEssential: string;
  iconType: 'docs' | 'aid' | 'water' | 'whistle' | 'laptop' | 'teddy' | 'textbook' | 'powerbank';
}

export interface BoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
}
