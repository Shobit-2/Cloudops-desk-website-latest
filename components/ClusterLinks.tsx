import React from 'react';
import { Link } from 'react-router-dom';
import { siteLinkGroups } from '../data/siteLinks';

// Grid of links to every page in one service group (hub -> spoke internal linking).
const ClusterLinks: React.FC<{ group: string; heading: string; exclude?: string }> = ({ group, heading, exclude }) => {
  const g = siteLinkGroups.find((x) => x.heading === group);
  if (!g) return null;
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{heading}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {g.links.filter((l) => l.path !== exclude).map((l) => (
          <Link key={l.path} to={l.path}
            className="px-4 py-3 bg-white dark:bg-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-primary-500 hover:text-primary-500 transition-colors">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ClusterLinks;
