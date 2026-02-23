"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, FileText, FileImage, FileArchive, File } from "lucide-react";

interface ResourceCardProps {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  category: string;
  downloadCount: number;
}

function getFileIcon(fileType: string) {
  if (fileType.includes("pdf") || fileType.includes("document"))
    return FileText;
  if (fileType.includes("image")) return FileImage;
  if (fileType.includes("zip") || fileType.includes("archive"))
    return FileArchive;
  return File;
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export function ResourceCard({
  id,
  title,
  description,
  fileUrl,
  fileName,
  fileSize,
  fileType,
  category,
  downloadCount,
}: ResourceCardProps) {
  const FileIcon = getFileIcon(fileType);

  async function handleDownload() {
    await fetch(`/api/resources/${id}/download`, { method: "POST" });
    window.open(fileUrl, "_blank");
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="text-xs">
            {category}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {downloadCount} downloads
          </span>
        </div>
        <CardTitle className="text-lg leading-snug mt-2 flex items-start gap-2">
          <FileIcon className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {fileName} &middot; {formatFileSize(fileSize)}
          </span>
          <Button size="sm" onClick={handleDownload} className="gap-1.5">
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
