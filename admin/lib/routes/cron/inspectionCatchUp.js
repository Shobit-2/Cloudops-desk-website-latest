// Second daily URL Inspection run: only URLs not checked successfully in the last few hours (trigger 'catch-up').
import { cronHandler } from './sync.js';

export const GET = cronHandler('inspection', 'catch-up');
