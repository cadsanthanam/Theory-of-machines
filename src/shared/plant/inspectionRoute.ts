import { createContext } from 'react';

// Only the application knows which stations exist in this build.
export const InspectionRoute = createContext<{
  current: string;
  direct: boolean;
  stations: readonly { id: string; title: string }[];
  choose: (id: string) => void;
  close: () => void;
} | null>(null);
