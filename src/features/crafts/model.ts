import data from '../../data/crafts.json';

export type CraftTutorial = {
  id: string;
  title: string;
  priority: string;
  materials: string;
  steps: readonly { title: string; body: string }[];
  result: string;
  notes?: string;
  avoid: readonly string[];
  sources: readonly { label: string; url: string }[];
};

export const tutorials: readonly CraftTutorial[] = data.topics;
export const craftsPath = '/crafts';
export const craftRoute = `${craftsPath}/:craftId`;
export const craftPath = (id: string) => `${craftsPath}/${id}`;
export const findCraft = (id: string | undefined) => tutorials.find((tutorial) => tutorial.id === id);
