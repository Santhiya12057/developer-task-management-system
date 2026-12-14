const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
  Medium: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
};

const PriorityBadge = ({ priority }) => {
  const style = PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${style}`}
    >
      {priority}
    </span>
  );
};

export default PriorityBadge;
