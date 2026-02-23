import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { prisma } from "@/lib/prisma";

export const maxDuration = 30;

async function getKnowledgeContext() {
  const tutorials = await prisma.tutorial.findMany({
    where: { published: true },
    select: { title: true, slug: true, category: true, content: true },
  });

  const resources = await prisma.resource.findMany({
    select: { title: true, description: true, category: true, fileName: true },
  });

  const tutorialContext = tutorials
    .map(
      (t) =>
        `Tutorial: "${t.title}" (category: ${t.category}, link: /tutorials/${t.slug})\nSummary: ${t.content.slice(0, 200)}...`
    )
    .join("\n\n");

  const resourceContext = resources
    .map(
      (r) =>
        `Resource: "${r.title}" (category: ${r.category}, file: ${r.fileName})\nDescription: ${r.description}`
    )
    .join("\n\n");

  return { tutorialContext, resourceContext };
}

export async function POST(req: Request) {
  const { messages, provider = "openai" } = await req.json();

  const { tutorialContext, resourceContext } = await getKnowledgeContext();

  const systemPrompt = `You are the PubGen University AI Assistant. You help users navigate PubGen's knowledge base, find the right tutorials, and answer questions about PubGen.ai.

You have access to the following tutorials and resources:

=== TUTORIALS ===
${tutorialContext || "No tutorials available yet."}

=== RESOURCES ===
${resourceContext || "No resources available yet."}

Guidelines:
- When a user asks a question, try to direct them to the most relevant tutorial or resource
- Provide links using the tutorial slug format: /tutorials/[slug]
- For resource downloads, direct users to the Resources page at /resources
- Be helpful, concise, and friendly
- If you don't know the answer or can't find a relevant tutorial, suggest they create a support ticket at /tickets/new
- Always mention the specific tutorial or resource title when recommending one`;

  const model =
    provider === "anthropic"
      ? anthropic("claude-sonnet-4-20250514")
      : openai("gpt-4o");

  const result = streamText({
    model,
    system: systemPrompt,
    messages,
  });

  return result.toUIMessageStreamResponse();
}
