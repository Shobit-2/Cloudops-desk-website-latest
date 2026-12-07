import React from 'react';
import { Link } from 'react-router-dom';

// Renders [text](/path) as internal links and **text** as bold. Nothing else is interpreted.
const TOKEN = /\[([^\]]+)\]\((\/[^)\s]*)\)|\*\*([^*]+)\*\*/g;

const RichText: React.FC<{ text: string }> = ({ text }) => {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      out.push(
        <Link key={m.index} to={m[2]} className="text-primary-600 dark:text-primary-400 font-semibold underline underline-offset-2">
          {m[1]}
        </Link>,
      );
    } else {
      out.push(<strong key={m.index} className="text-slate-900 dark:text-white">{m[3]}</strong>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
};

export default RichText;
