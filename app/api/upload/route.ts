import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { InvalidImageError } from "@/lib/compressImage";

export async function POST(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    const contentType = request.headers.get("content-type") || "";
    let file: Buffer | string | null = null;

    // JSON request with a base64 string
    if (contentType.includes("application/json")) {
      const body = await request.json();
      if (typeof body.file === "string") file = body.file;
    }
    // FormData request
    else if (contentType.includes("multipart/form-data")) {
      const entry = (await request.formData()).get("file");
      if (entry instanceof File) file = Buffer.from(await entry.arrayBuffer());
    } else {
      return NextResponse.json(
        { error: "Invalid content type. Expected JSON or FormData" },
        { status: 400 }
      );
    }

    if (!file || file.length === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const { url, public_id } = await uploadImage(file, "carousel");

    return NextResponse.json({ success: true, data: { url, public_id } });
  } catch (error) {
    if (error instanceof InvalidImageError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
