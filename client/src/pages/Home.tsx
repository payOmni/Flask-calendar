import { useReminders } from "@/hooks/use-reminders";
import { CreateReminderDialog } from "@/components/CreateReminderDialog";
import { ReminderCard } from "@/components/ReminderCard";
import { StatsOverview } from "@/components/StatsOverview";
import { Loader2, CalendarHeart } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: reminders, isLoading, error } = useReminders();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <p className="text-muted-foreground font-medium">Loading reminders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center space-y-4 max-w-md p-8 bg-white rounded-2xl shadow-xl">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600">
            <CalendarHeart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-red-900">Something went wrong</h2>
          <p className="text-red-600/80">{(error as Error).message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const sortedReminders = [...(reminders || [])].sort((a, b) => 
    new Date(a.remindTime).getTime() - new Date(b.remindTime).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Header Section */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <CalendarHeart className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
              GrandmaReminder
            </h1>
          </div>
          <div className="hidden md:flex items-center text-sm text-muted-foreground font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            System Online
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-foreground tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground mt-1 text-lg">Manage scheduled calls and track status.</p>
          </div>
          <CreateReminderDialog />
        </div>

        <StatsOverview reminders={reminders || []} />

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
              Upcoming & Recent
              <span className="bg-muted px-2.5 py-0.5 rounded-full text-xs text-muted-foreground">
                {sortedReminders.length}
              </span>
            </h3>
          </div>

          {sortedReminders.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 bg-white rounded-3xl border border-dashed border-border shadow-sm"
            >
              <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarHeart className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <h3 className="text-xl font-bold text-foreground">No reminders yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mt-2 mb-6">
                Scheduled reminders will appear here. Add one to get started!
              </p>
              <CreateReminderDialog />
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedReminders.map((reminder) => (
                <motion.div
                  key={reminder.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <ReminderCard reminder={reminder} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
