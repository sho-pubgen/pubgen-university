import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";

interface TicketListProps {
  tickets: Array<{
    id: string;
    subject: string;
    status: string;
    priority: string;
    createdAt: string;
    updatedAt: string;
    user: { name: string; email: string };
    _count: { messages: number };
  }>;
  basePath?: string;
}

const statusColors: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  IN_PROGRESS: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  CLOSED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  HIGH: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  URGENT: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

export function TicketList({ tickets, basePath = "/tickets" }: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No tickets found
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tickets.map((ticket) => {
        const date = new Date(ticket.updatedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <Link key={ticket.id} href={`${basePath}/${ticket.id}`}>
            <div className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 cursor-pointer">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{ticket.subject}</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {ticket.user.name} &middot; {date}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {ticket._count.messages}
                </span>
                <Badge className={`text-xs ${priorityColors[ticket.priority]}`} variant="secondary">
                  {ticket.priority}
                </Badge>
                <Badge className={`text-xs ${statusColors[ticket.status]}`} variant="secondary">
                  {ticket.status.replace("_", " ")}
                </Badge>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
