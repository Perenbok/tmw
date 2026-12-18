import rawData from "./workCategories.json";

export interface WorkPhoto {
  id: string;
  src: string;
  title: string;
  location: string;
  spec: string;
}

export interface WorkCategory {
  code: string;
  slug: string;
  href: string;
  title: string;
  subtitle: string;
  coverImage: string;
  photos: WorkPhoto[];
}

export const WORK_CATEGORIES: WorkCategory[] = rawData as WorkCategory[];
