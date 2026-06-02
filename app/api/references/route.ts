import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { db: { schema: "api" } },
  );
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey || apiKey !== process.env.API_SECRET_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    project_name,
    total_reference,
    converted_reference,
    unconverted_reference,
  } = body as Record<string, unknown>;

  if (!project_name || typeof project_name !== "string") {
    return NextResponse.json(
      { error: "project_name is required" },
      { status: 400 },
    );
  }

  if (
    typeof total_reference !== "number" ||
    typeof converted_reference !== "number" ||
    typeof unconverted_reference !== "number"
  ) {
    return NextResponse.json(
      {
        error:
          "total_reference, converted_reference, unconverted_reference must be numbers",
      },
      { status: 400 },
    );
  }

  const { error } = await supabase
    .from("reference_track")
    .insert({
      project_name,
      total_reference,
      converted_reference,
      unconverted_reference,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Record saved successfully" }, { status: 201 });
}
