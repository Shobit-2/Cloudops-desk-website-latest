// Daily PageSpeed job (see vercel.json), separate from the audit job so slow competitor sites can't use up its time.
import { cronHandler } from './sync.js';

export const GET = cronHandler('pagespeed');
