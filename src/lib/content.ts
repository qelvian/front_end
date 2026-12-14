import testimonialsData from '../data/testimonials.json';

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  approved: boolean;
}

/** Only real quotes with written approval are ever shown. */
export function approvedTestimonials(list: unknown[] = testimonialsData): Testimonial[] {
  return (list as Testimonial[]).filter(
    (t) => t && t.approved === true && t.quote?.trim() && t.name?.trim(),
  );
}
