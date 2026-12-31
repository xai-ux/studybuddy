import { NextRequest, NextResponse } from "next/server";
import { topicsForExam } from "@/lib/catalog";
export function GET(request: NextRequest) {
  const examId = request.nextUrl.searchParams.get("examId") ?? "";
  if (!examId) return NextResponse.json({ error: "examId is required." }, { status: 400 });
  return NextResponse.json({ topics: topicsForExam(examId) });
}
