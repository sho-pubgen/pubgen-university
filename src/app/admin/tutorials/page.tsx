"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";

interface Tutorial {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  videoUrl: string | null;
  published: boolean;
  createdAt: string;
}

export default function AdminTutorialsPage() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "",
    videoUrl: "",
    published: true,
  });

  async function fetchTutorials() {
    const res = await fetch("/api/tutorials");
    const data = await res.json();
    setTutorials(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchTutorials();
  }, []);

  function resetForm() {
    setForm({ title: "", content: "", category: "", videoUrl: "", published: true });
    setEditingId(null);
  }

  function handleEdit(tutorial: Tutorial) {
    setForm({
      title: tutorial.title,
      content: tutorial.content,
      category: tutorial.category,
      videoUrl: tutorial.videoUrl || "",
      published: tutorial.published,
    });
    setEditingId(tutorial.id);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const url = editingId ? `/api/tutorials/${editingId}` : "/api/tutorials";
    const method = editingId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    setDialogOpen(false);
    resetForm();
    fetchTutorials();
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this tutorial?")) return;

    await fetch(`/api/tutorials/${id}`, { method: "DELETE" });
    fetchTutorials();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Manage Tutorials</h2>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Tutorial
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Tutorial" : "New Tutorial"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="e.g. Getting Started, Advanced, API"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Content (Markdown)</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  rows={12}
                  placeholder="Write tutorial content in Markdown..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Video URL (optional)</Label>
                <Input
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm({ ...form, videoUrl: e.target.value })
                  }
                  placeholder="https://www.youtube.com/embed/..."
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={form.published}
                  onChange={(e) =>
                    setForm({ ...form, published: e.target.checked })
                  }
                  className="rounded"
                />
                <Label htmlFor="published">Published</Label>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingId ? "Update" : "Create"} Tutorial
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : tutorials.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No tutorials yet. Create your first one!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {tutorials.map((tutorial) => (
            <div
              key={tutorial.id}
              className="flex items-center justify-between gap-4 rounded-lg border p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium truncate">{tutorial.title}</p>
                  <Badge variant="secondary" className="text-xs">
                    {tutorial.category}
                  </Badge>
                  {!tutorial.published && (
                    <Badge variant="outline" className="text-xs">
                      Draft
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  /tutorials/{tutorial.slug}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(tutorial)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(tutorial.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
