import { NextResponse } from "next/server";
import { publicRuntimeConfig } from "@/lib/server/supabase";
export const dynamic = "force-dynamic";
export function GET() { return NextResponse.json(publicRuntimeConfig(), { headers: { "Cache-Control": "no-store" } }); }
