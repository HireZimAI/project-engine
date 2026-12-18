import ideas from '@/data/ideas.json';

export interface Idea {
  title: string;
  category: string;
  whatItIs: string;
  goodFor: string;
}

export const IDEAS: Idea[] = ideas;
