"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Download, TicketCheck, Users } from "lucide-react";

interface Stats {
  tutorials: number;
  resources: number;
  openTickets: number;
  users: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    tutorials: 0,
    resources: 0,
    openTickets: 0,
    users: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    { title: "Tutorials", value: stats.tutorials, icon: BookOpen },
    { title: "Resources", value: stats.resources, icon: Download },
    { title: "Open Tickets", value: stats.openTickets, icon: TicketCheck },
    { title: "Users", value: stats.users, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Admin Overview</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
