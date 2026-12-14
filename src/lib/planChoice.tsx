import { createContext, useContext, useState } from 'react';

interface PlanChoice {
  plan: string;
  choose: (id: string) => void;
}

const PlanChoiceContext = createContext<PlanChoice>({ plan: '', choose: () => {} });

/** Carries the plan picked in Plans down to the contact form. */
export function PlanChoiceProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlan] = useState('');
  return <PlanChoiceContext.Provider value={{ plan, choose: setPlan }}>{children}</PlanChoiceContext.Provider>;
}

export const usePlanChoice = () => useContext(PlanChoiceContext);
