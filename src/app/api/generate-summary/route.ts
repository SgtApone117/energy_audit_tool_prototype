import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your-openai-api-key-here") {
      return NextResponse.json(
        { error: "Summary generation is not configured. Please contact your administrator." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { auditSummary } = body;

    if (!auditSummary) {
      return NextResponse.json({ error: "Missing audit summary data" }, { status: 400 });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a professional energy auditor writing preliminary report summaries for commercial building energy audit reports in Connecticut. Write clear, professional, actionable summaries. Use specific numbers from the data provided. Be concise but thorough. Do NOT use markdown formatting — write in plain text with paragraphs separated by blank lines.`,
        },
        {
          role: "user",
          content: `Write a professional preliminary report summary for this energy audit report. Include:
1. A brief overview of the building and audit scope
2. Key findings about energy performance (EUI, costs, benchmarks)
3. Top concerns identified during the audit
4. Summary of recommended measures with total savings potential
5. A closing statement about next steps

Here is the audit data:
${auditSummary}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const summary = completion.choices[0]?.message?.content ?? "Unable to generate summary.";

    return NextResponse.json({ summary });
  } catch (error: unknown) {
    console.error("Summary generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate summary";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
