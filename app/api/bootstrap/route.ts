import { NextResponse } from "next/server";
import { getRequestAccount } from "@/lib/server/supabase";
import { getAccountState } from "@/lib/server/persistence";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const account = await getRequestAccount(request);
    if (!account) return NextResponse.json({ error: "Sign in to load account data." }, { status: 401 });
    return NextResponse.json({ state: await getAccountState(account) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = typeof error === "object" && error && "status" in error ? Number(error.status) : 500;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Account data could not be loaded." }, { status });
  }
}
