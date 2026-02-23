"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Video, Calendar } from "lucide-react";

interface Tutorial {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  videoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function TutorialPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const [tutorial, setTutorial] = useState<Tutorial | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTutorial() {
      const res = await fetch(`/api/tutorials?search=${slug}`);
      const data = await res.json();
      const found = data.find((t: Tutorial) => t.slug === slug);
      if (found) {
        setTutorial(found);
      }
      setLoading(false);
    }
    fetchTutorial();
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-64 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  if (!tutorial) {
    return (
      <div className="text-center py-16">
        <p className="text-lg font-medium">Tutorial not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const date = new Date(tutorial.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tutorials
      </Button>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary">{tutorial.category}</Badge>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            {date}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{tutorial.title}</h1>
      </div>

      {tutorial.videoUrl && (
        <Card>
          <CardContent className="p-0 overflow-hidden rounded-lg">
            <div className="relative w-full pt-[56.25%]">
              <iframe
                src={tutorial.videoUrl}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground border-t">
              <Video className="h-4 w-4" />
              Video tutorial
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="prose prose-neutral dark:prose-invert max-w-none p-6">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {tutorial.content}
          </ReactMarkdown>
        </CardContent>
      </Card>
    </div>
  );
}
