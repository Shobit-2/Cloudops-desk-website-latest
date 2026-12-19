import React from 'react';

const TechStack: React.FC = () => {
  const techCategories = [
    {
      label: 'Cloud & DevOps',
      techs: [
        { name: 'AWS', icon: '/tech/amazonwebservices-original-wordmark.svg' },
        { name: 'Azure', icon: '/tech/azure-original.svg' },
        { name: 'GCP', icon: '/tech/googlecloud-original.svg' },
        { name: 'Kubernetes', icon: '/tech/kubernetes-plain.svg' },
        { name: 'Docker', icon: '/tech/docker-original.svg' },
        { name: 'Terraform', icon: '/tech/terraform-original.svg' },
        { name: 'GitHub Actions', icon: '/tech/github-original.svg' },
        { name: 'ArgoCD', icon: '/tech/argocd-original.svg' },
      ]
    },
    {
      label: 'Data & AI',
      techs: [
        { name: 'Python', icon: '/tech/python-original.svg' },
        { name: 'Spark', icon: '/tech/apachespark-original.svg' },
        { name: 'Kafka', icon: '/tech/apachekafka-original.svg' },
        { name: 'PostgreSQL', icon: '/tech/postgresql-original.svg' },
        { name: 'MongoDB', icon: '/tech/mongodb-original.svg' },
        { name: 'Grafana', icon: '/tech/grafana-original.svg' },
        { name: 'Prometheus', icon: '/tech/prometheus-original.svg' },
        { name: 'Power BI', icon: '/tech/New_Power_BI_Logo.svg' },
        { name: 'Data Engineering', icon: '/tech/apacheairflow-original.svg' },
      ]
    },
    {
      label: 'Development',
      techs: [
        { name: 'Java', icon: '/tech/java-original.svg' },
        { name: 'React', icon: '/tech/react-original.svg' },
        { name: 'Node.js', icon: '/tech/nodejs-original.svg' },
        { name: 'TypeScript', icon: '/tech/typescript-original.svg' },
        { name: 'Go', icon: '/tech/go-original.svg' },
        { name: 'Linux', icon: '/tech/linux-original.svg' },
      ]
    },
    {
      label: 'Enterprise & QA',
      techs: [
        { name: 'ServiceNow', icon: '/tech/servicenow-badge.svg' },
        { name: 'QA Automation', icon: '/tech/selenium-original.svg' },
        { name: 'Networking', icon: '/tech/ssh-original-wordmark.svg' },
      ]
    },
  ];

  return (
    <div id="techstack" className="py-24 border-y border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-xs font-black uppercase tracking-[0.3em] text-slate-600 dark:text-slate-400 mb-4">Supported Technology Stack</p>
        <p className="text-center text-slate-500 dark:text-slate-500 text-sm font-medium mb-16">Training, support & career services across all major tech domains</p>

        <div className="space-y-12">
          {techCategories.map((cat) => (
            <div key={cat.label}>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-primary-500 mb-6 ml-1">{cat.label}</p>
              <div className="flex flex-wrap items-center gap-8 md:gap-14 opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 duration-700">
                {cat.techs.map((tech) => (
                  <div key={tech.name} className="flex flex-col items-center gap-2 group">
                    <img src={tech.icon} alt={tech.name} loading="lazy"
                      className="w-10 h-10 transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-6" />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">{tech.name}</span>
                  </div>
                ))}
                <div className="text-xs font-bold text-slate-400 italic">+ many more</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechStack;
