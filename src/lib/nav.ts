import { approvedTestimonials } from './content';

export interface NavItem {
  id: string;
  label: string;
}

export function navItems(hasTestimonials = approvedTestimonials().length > 0): NavItem[] {
  return [
    { id: 'how-it-works', label: 'How it works' },
    ...(hasTestimonials ? [{ id: 'testimonials', label: 'Testimonials' }] : []),
    { id: 'governance', label: 'Governance' },
    { id: 'plans', label: 'Plans' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ];
}
