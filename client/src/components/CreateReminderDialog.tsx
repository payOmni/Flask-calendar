import { useState } from "react";
import { useCreateReminder } from "@/hooks/use-reminders";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function CreateReminderDialog() {
  const [open, setOpen] = useState(false);
  const { mutate: createReminder, isPending } = useCreateReminder();
  const { toast } = useToast();

  const [body, setBody] = useState("");
  const [remindTime, setRemindTime] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!body || !remindTime) {
      toast({
        title: "Validation Error",
        description: "Please fill out all fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Ensure date is in the future? Optional, but good UX.
      const date = new Date(remindTime);
      
      createReminder(
        { body, remindTime: date },
        {
          onSuccess: () => {
            setOpen(false);
            setBody("");
            setRemindTime("");
            toast({
              title: "Reminder Scheduled",
              description: "Grandma will get a call at the scheduled time!",
            });
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: error.message,
              variant: "destructive",
            });
          },
        }
      );
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Invalid date format",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-semibold rounded-xl">
          <Plus className="mr-2 h-5 w-5" />
          New Reminder
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Schedule a Call</DialogTitle>
          <DialogDescription>
            We'll call Grandma with this message at the specified time.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="message" className="text-sm font-medium text-foreground/80">Message to say</Label>
            <Textarea
              id="message"
              placeholder="Hi Grandma, remember to take your heart medication..."
              className="resize-none rounded-xl bg-muted/30 border-2 focus:ring-0 focus:border-primary/50 transition-colors"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time" className="text-sm font-medium text-foreground/80">When to call</Label>
            <Input
              id="time"
              type="datetime-local"
              className="rounded-xl bg-muted/30 border-2 focus:ring-0 focus:border-primary/50 transition-colors"
              value={remindTime}
              onChange={(e) => setRemindTime(e.target.value)}
              disabled={isPending}
            />
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              className="w-full rounded-xl font-semibold shadow-md" 
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scheduling...
                </>
              ) : (
                "Schedule Reminder"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
