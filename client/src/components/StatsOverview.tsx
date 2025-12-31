import { type Reminder } from "@shared/schema";
import { CheckCircle2, Clock, AlertTriangle } from "lucide-react";

interface StatsOverviewProps {
  reminders: Reminder[];
}

export function StatsOverview({ reminders }: StatsOverviewProps) {
  const total = reminders.length;
  const pending = reminders.filter(r => r.status === 'pending' || r.status === 'calling').length;
  const completed = reminders.filter(r => r.status === 'completed').length;
  const failed = reminders.filter(r => ['failed', 'no_answer'].includes(r.status)).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border border-yellow-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-yellow-700/80 font-medium text-sm uppercase tracking-wide">Pending Calls</p>
            <p className="text-4xl font-display font-bold text-yellow-900 mt-1">{pending}</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-700/80 font-medium text-sm uppercase tracking-wide">Successful</p>
            <p className="text-4xl font-display font-bold text-green-900 mt-1">{completed}</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 border border-red-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-red-700/80 font-medium text-sm uppercase tracking-wide">Failed / No Answer</p>
            <p className="text-4xl font-display font-bold text-red-900 mt-1">{failed}</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>
    </div>
  );
}
