import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedImage, saveUploadedImage } from "@/lib/storage";
import { classifyImage } from "@/lib/classify";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.clothingItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  let saved;
  try {
    saved = await saveUploadedImage(session.user.id, file);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  let classification;
  try {
    classification = await classifyImage(file);
  } catch (error) {
    await deleteUploadedImage(saved.url);
    const message = error instanceof Error ? error.message : "Classification failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  try {
    const item = await prisma.clothingItem.create({
      data: {
        userId: session.user.id,
        imageUrl: saved.url,
        ...classification,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    // Log the real Prisma error server-side; don't leak DB details to the client.
    console.error("Failed to save clothing item:", error);
    await deleteUploadedImage(saved.url);
    return NextResponse.json(
      { error: "Couldn't save the item to your wardrobe. Please try again." },
      { status: 500 }
    );
  }
}
