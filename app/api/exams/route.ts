import { NextResponse } from "next/server";
import { examCatalog } from "@/lib/catalog";
export function GET() { return NextResponse.json({ exams: examCatalog }); }
