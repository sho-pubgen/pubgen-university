import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Video } from "lucide-react";

interface TutorialCardProps {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  videoUrl?: string | null;
  createdAt: string;
}

export function TutorialCard({
  title,
  slug,
  category,
  content,
  videoUrl,
  createdAt,
}: TutorialCardProps) {
  const preview = content.replace(/[#*`>\-\[\]()!]/g, "").slice(0, 120) + "...";
  const date = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link href={`/tutorials/${slug}`}>
      <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="text-xs">
              {category}
            </Badge>
            {videoUrl && <Video className="h-4 w-4 text-muted-foreground" />}
          </div>
          <CardTitle className="text-lg leading-snug mt-2 flex items-start gap-2">
            <BookOpen className="h-5 w-5 shrink-0 text-primary mt-0.5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3">{preview}</p>
          <p className="text-xs text-muted-foreground mt-3">{date}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
