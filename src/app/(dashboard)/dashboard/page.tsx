"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Download, TicketCheck, MessageCircle } from "lucide-react";

const quickLinks = [
  {
    title: "Tutorials",
    description: "Browse step-by-step guides and video tutorials",
    href: "/tutorials",
    icon: BookOpen,
  },
  {
    title: "Resources",
    description: "Download templates, PDFs, and other materials",
    href: "/resources",
    icon: Download,
  },
  {
    title: "Support Tickets",
    description: "Submit and track your support requests",
    href: "/tickets",
    icon: TicketCheck,
  },
  {
    title: "AI Assistant",
    description: "Ask questions and get instant help",
    href: "#chat",
    icon: MessageCircle,
  },
];

export default function DashboardPage() {
  const { data: session } = useSession();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {session?.user?.name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Explore tutorials, download resources, or get help from our AI assistant.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="h-full transition-colors hover:bg-muted/50 cursor-pointer">
              <CardHeader className="flex flex-row items-center gap-3 pb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <link.icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">{link.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{link.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>
            New to PubGen? Here are some things you can do to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                1
              </div>
              <div>
                <p className="font-medium">Browse Tutorials</p>
                <p className="text-sm text-muted-foreground">
                  Check out our library of tutorials to learn how to use PubGen effectively.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                2
              </div>
              <div>
                <p className="font-medium">Download Resources</p>
                <p className="text-sm text-muted-foreground">
                  Access templates, guides, and reference materials to speed up your workflow.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                3
              </div>
              <div>
                <p className="font-medium">Ask the AI Assistant</p>
                <p className="text-sm text-muted-foreground">
                  Click the chat bubble in the bottom right corner to get instant answers.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
