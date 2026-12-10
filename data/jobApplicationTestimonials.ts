// Real client testimonials for /job-application. The section stays hidden while this list is empty.
//
// Rules for every entry:
// - The quote is the client's own words (e.g. copied from their WhatsApp message), lightly trimmed at most.
// - The client agreed to it being published anonymously. No names, photos or employer details unless they agree.
// - `interviewedAt` lists companies only with the client's agreement. Otherwise use `industries`
//   (e.g. ['Fintech', 'Retail']) or leave both out.
export interface JobApplicationTestimonial {
  quote: string;
  /** Role or title, e.g. 'DevOps Engineer' */
  role: string;
  /** Short background line, e.g. '6 years · Relocating to the UK' */
  background?: string;
  /** Score the client gave, out of 10 */
  score?: number;
  interviewedAt?: string[];
  industries?: string[];
}

const jobApplicationTestimonials: JobApplicationTestimonial[] = [];

export default jobApplicationTestimonials;
