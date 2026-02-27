import data from './placeholder-images.json';

export type SystemLogoType = "primary" | "dark" | "icon";

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;
