// Interface for individual items within a step
interface Item {
  id: number;
  order: number;
  title: string;
  description: string;
  canExpand: boolean;
  type: string;
  value: string;
}

// Interface for each step containing multiple items
interface Step {
  id: number;
  order: number;
  title: string;
  item: Item[];
}

// Interface for the main attributes object
interface Attributes {
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  title: string;
  step: Step[];
}

// Interface for the data object that includes attributes
interface Data {
  id: number;
  attributes: Attributes;
}

// Interface for the response object from the API
interface SelectLensPageResponse {
  data: Data;
  meta: Record<string, unknown>; // Meta can be further detailed if its structure is known
}

export type { SelectLensPageResponse, Data, Attributes, Step, Item };
