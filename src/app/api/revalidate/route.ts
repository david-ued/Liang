import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = {
  _type: string;
  slug?: { current?: string };
};

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET;
    if (!secret) {
      return NextResponse.json(
        { message: "Missing SANITY_REVALIDATE_SECRET" },
        { status: 500 }
      );
    }

    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      secret
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { message: "Invalid signature" },
        { status: 401 }
      );
    }
    if (!body?._type) {
      return NextResponse.json({ message: "Bad request" }, { status: 400 });
    }

    const slug = body.slug?.current;

    switch (body._type) {
      case "work":
        revalidatePath("/");
        if (slug) revalidatePath(`/work/${slug}`);
        // 上下架與排序會影響所有系列頁
        revalidatePath("/collection/[slug]", "page");
        revalidatePath("/sitemap.xml");
        break;
      case "collection":
        revalidatePath("/");
        if (slug) revalidatePath(`/collection/${slug}`);
        revalidatePath("/sitemap.xml");
        break;
      case "siteSettings":
        // 標題／footer 全站皆有，整站重新驗證
        revalidatePath("/", "layout");
        break;
      default:
        return NextResponse.json({
          revalidated: false,
          message: `Ignored type: ${body._type}`,
        });
    }

    return NextResponse.json({
      revalidated: true,
      type: body._type,
      slug: slug ?? null,
    });
  } catch (error) {
    console.error("[revalidate] error", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
