import { format } from "date-fns";
import { Trash2, Phone, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { type Reminder } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useDeleteReminder } from "@/hooks/use-reminders";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ReminderCardProps {
  reminder: Reminder;
}

export function ReminderCard({ reminder }: ReminderCardProps) {
  const { mutate: deleteReminder, isPending } = useDeleteReminder();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this reminder?")) {
      deleteReminder(reminder.id, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "Reminder removed successfully." });
        },
      });
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "completed":
        return {
          icon: CheckCircle2,
          label: "Call Completed",
          className: "bg-green-100 text-green-700 border-green-200",
        };
      case "calling":
        return {
          icon: Phone,
          label: "Calling Now...",
          className: "bg-blue-100 text-blue-700 border-blue-200 animate-pulse",
        };
      case "failed":
      case "no_answer":
        return {
          icon: AlertCircle,
          label: status === "no_answer" ? "No Answer" : "Call Failed",
          className: "bg-red-100 text-red-700 border-red-200",
        };
      default:
        return {
          icon: Clock,
          label: "Scheduled",
          className: "bg-yellow-100 text-yellow-700 border-yellow-200",
        };
    }
  };

  const statusConfig = getStatusConfig(reminder.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="group relative bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md hover:border-border transition-all duration-300">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={cn("status-badge gap-1.5 pr-3", statusConfig.className)}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig.label}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              ID: #{reminder.id}
            </span>
          </div>
          
          <h3 className="text-lg font-semibold text-foreground break-words leading-tight mb-2">
            "{reminder.body}"
          </h3>
          
          <div className="flex items-center text-sm text-muted-foreground font-medium">
            <Clock className="w-4 h-4 mr-1.5 opacity-70" />
            {format(new Date(reminder.remindTime), "PPP 'at' p")}
          </div>
        </div>

        <div className="pt-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            onClick={handleDelete}
            disabled={isPending}
            aria-label="Delete reminder"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>
      
      {/* Visual accent bar on left */}
      <div className={cn(
        "absolute left-0 top-6 bottom-6 w-1 rounded-r-full",
        reminder.status === 'completed' ? "bg-green-500" :
        reminder.status === 'failed' || reminder.status === 'no_answer' ? "bg-destructive" :
        reminder.status === 'calling' ? "bg-blue-500" :
        "bg-yellow-500"
      )} />
    </div>
  );
}
