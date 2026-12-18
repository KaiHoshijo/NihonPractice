export interface Grammar {
  romaji: string;
  pattern: string;
  meaning: string;
  examples: string;
  formation: string;
  level: string;
};

export type Response = {
  explanation: string;
  examples: { japanese: string; english: string }[];
}


export interface Explanation {
  pattern: string;
  level: string;
  explanation: string;
  examples: string;
}

export enum NLevel {
  N5 = 'N5',
  N4 = 'N4',
  N3 = 'N3',
  N2 = 'N2',
  N1 = 'N1',
};
