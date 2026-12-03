
export enum ViewMode {
  MOCKUP = 'mockup',
  EDIT = 'edit',
  GENERATE = 'generate'
}

export type ProductType = 'Mug' | 'T-Shirt' | 'Tote Bag' | 'Cap' | 'Notebook';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface GenerationParams {
  prompt: string;
  size: ImageSize;
  aspectRatio: AspectRatio;
}
