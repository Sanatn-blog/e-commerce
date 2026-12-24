import { NextResponse } from "next/server";

// Returns a 404 response in production, else null. Use it for routes that only
// exist to help during development.
export function blockInProduction() {
  if (process.env.NODE_ENV !== "production") return null;

  return NextResponse.json(
    { success: false, error: "Not found" },
    { status: 404 }
  );
}
