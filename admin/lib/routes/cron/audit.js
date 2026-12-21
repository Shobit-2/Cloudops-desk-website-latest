// Second daily cron job: site crawler, tasks and competitors (PageSpeed has its own job, cron/pagespeed.js). Same secret check as /api/cron/sync.
import { cronHandler } from './sync.js';

export const GET = cronHandler('dailyAudit');
