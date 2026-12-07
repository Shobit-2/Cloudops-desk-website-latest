import type { LandingPageData } from './types';
import jobSupport from './jobSupport';
import training from './training';
import certification from './certification';
import interview from './interview';
import jobSupport2 from './jobSupport2';

export const landingPages: LandingPageData[] = [...jobSupport, ...jobSupport2, ...training, ...certification, ...interview];

export const getLandingPage = (path: string) => landingPages.find((p) => p.path === path);
