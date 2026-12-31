import { NextRequest, NextResponse } from "next/server";
import { topicsForExam, examCatalog } from "@/lib/catalog";
import { searchYouTube } from "@/lib/server/youtube";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const examId = request.nextUrl.searchParams.get("examId") ?? "";
  const topicId = request.nextUrl.searchParams.get("topicId") ?? "";
  const exam = examCatalog.find(item => item.id === examId);
  const topic = topicsForExam(examId).find(item => item.id === topicId);
  if (!exam || !topic) return NextResponse.json({ error: "Choose a valid exam and topic." }, { status: 400 });
  try {
    const result = await searchYouTube({ exam: exam.name, subject: topic.subjectName, topic: topic.name });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Video search is temporarily unavailable." }, { status: 503 });
  }
}
