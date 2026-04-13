import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { message: "Course detail route is not implemented yet." },
    { status: 501 }
  );
}
