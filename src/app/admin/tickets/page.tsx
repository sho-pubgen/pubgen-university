"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { TicketList } from "@/components/ticket-list";
import { TicketCheck } from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  user: { name: string; email: string };
  _count: { messages: number };
}

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTickets() {
      setLoading(true);
      const params = new URLSearchParams({ all: "true" });
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/tickets?${params}`);
      const data = await res.json();
      setTickets(data);
      setLoading(false);
    }
    fetchTickets();
  }, [statusFilter]);

  const statuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">All Support Tickets</h2>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={statusFilter === null ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter(null)}
        >
          All
        </Button>
        {statuses.map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status.replace("_", " ")}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <TicketCheck className="h-12 w-12 text-muted-foreground/50 mb-3" />
          <p className="font-medium">No tickets found</p>
        </div>
      ) : (
        <TicketList tickets={tickets} basePath="/admin/tickets" />
      )}
    </div>
  );
}
