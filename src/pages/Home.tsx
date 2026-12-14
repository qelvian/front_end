import { Hero } from '../sections/Hero/Hero';
import { HowItWorks } from '../sections/HowItWorks/HowItWorks';
import { Trace } from '../sections/Trace/Trace';
import { Teams } from '../sections/Teams/Teams';
import { Testimonials } from '../sections/Testimonials/Testimonials';
import { Governance } from '../sections/Governance/Governance';
import { Why } from '../sections/Why/Why';
import { Plans } from '../sections/Plans/Plans';
import { Faq } from '../sections/Faq/Faq';
import { Contact } from '../sections/Contact/Contact';
import { PlanChoiceProvider } from '../lib/planChoice';

export function Home() {
  return (
    <PlanChoiceProvider>
      <Hero />
      <HowItWorks />
      <Trace />
      <Teams />
      <Testimonials />
      <Governance />
      <Why />
      <Plans />
      <Faq />
      <Contact />
    </PlanChoiceProvider>
  );
}
