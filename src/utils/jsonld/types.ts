export interface SchemaObject {
  '@type': string | string[];
  [key: string]: unknown;
}

export interface SchemaGraph {
  '@context': string;
  '@graph': SchemaObject[];
}
