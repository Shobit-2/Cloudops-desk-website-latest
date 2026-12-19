// Second daily cron job: site crawler and PageSpeed. Same secret check as /api/cron/sync.
import { cronHandler } from './sync.js';

export const GET = cronHandler('audit');
