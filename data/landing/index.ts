import type { LandingPageData } from './types';
import jobSupport from './jobSupport';
import training from './training';
import certification from './certification';
import interview from './interview';

export const landingPages: LandingPageData[] = [...jobSupport, ...training, ...certification, ...interview];

export const getLandingPage = (path: string) => landingPages.find((p) => p.path === path);
