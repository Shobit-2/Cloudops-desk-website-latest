// URL Inspection cron jobs (see vercel.json). The main run is a full pass over every sitemap URL with the whole time
// budget; the catch-up run an hour later checks only what the main run did not reach or failed on.
import { cronHandler } from './sync.js';

export const GET = cronHandler('inspection');
