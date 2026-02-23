"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Send, Loader2, Shield, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  message: string;
  createdAt: string;
  user: { id: string; name: string; role: string };
}

interface Ticket {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
  messages: Message[];
}

const statusColors: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  IN_PROGRESS: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  CLOSED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

export default function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function fetchTicket() {
      const res = await fetch(`/api/tickets/${id}`);
      if (res.ok) {
        setTicket(await res.json());
      }
      setLoading(false);
    }
    fetchTicket();
  }, [id]);

  async function handleStatusChange(status: string) {
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (res.ok) {
      setTicket((prev) => (prev ? { ...prev, status } : prev));
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    const res = await fetch(`/api/tickets/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (res.ok) {
      const newMessage = await res.json();
      setTicket((prev) =>
        prev ? { ...prev, messages: [...prev.messages, newMessage] } : prev
      );
      setMessage("");
    }
    setSending(false);
  }

  if (loading) {
    return <div className="h-48 bg-muted animate-pulse rounded" />;
  }

  if (!ticket) {
    return (
      <div className="text-center py-16">
        <p className="text-lg font-medium">Ticket not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Badge className={statusColors[ticket.status]} variant="secondary">
                {ticket.status.replace("_", " ")}
              </Badge>
              <Badge variant="outline">{ticket.priority}</Badge>
            </div>
            <Select
              value={ticket.status}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <CardTitle className="text-xl mt-2">{ticket.subject}</CardTitle>
          <p className="text-sm text-muted-foreground">
            From {ticket.user.name} ({ticket.user.email})
          </p>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-semibold">Conversation</h3>
        <Separator />

        {ticket.messages.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No replies yet
          </p>
        ) : (
          <div className="space-y-4">
            {ticket.messages.map((msg) => {
              const isAdmin = msg.user.role === "ADMIN";
              const isOwn = msg.user.id === session?.user?.id;
              const msgDate = new Date(msg.createdAt).toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
              );

              return (
                <div
                  key={msg.id}
                  className={cn("flex gap-3", isOwn ? "flex-row-reverse" : "")}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      isAdmin ? "bg-primary text-primary-foreground" : "bg-muted"
                    )}
                  >
                    {isAdmin ? <Shield className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>
                  <div className={cn("max-w-[80%] rounded-lg p-3", isOwn ? "bg-primary/10" : "bg-muted")}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{msg.user.name}</span>
                      {isAdmin && (
                        <Badge variant="secondary" className="text-[10px] px-1 py-0">Admin</Badge>
                      )}
                      <span className="text-xs text-muted-foreground">{msgDate}</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your reply..."
            rows={2}
            className="flex-1"
          />
          <Button
            type="submit"
            size="icon"
            className="h-auto"
            disabled={sending || !message.trim()}
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
