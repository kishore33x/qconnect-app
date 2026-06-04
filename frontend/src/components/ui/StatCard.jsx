import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

export default function StatCard({ label, value, helper, accent = 'bg-hospital-600' }) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
          {helper ? <p className="mt-2 text-sm text-slate-500">{helper}</p> : null}
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-hospital-700">
          <ArrowUpRight size={18} />
        </div>
      </div>
    </Card>
  );
}
