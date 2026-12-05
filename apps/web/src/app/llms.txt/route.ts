import { llmsText } from "@/lib/seo";

export const dynamic = "force-static";

/** {@link openspec/specs/seo-base/spec.md#requirement-llmstxt-lists-the-live-pages} */
export function GET() {
  return new Response(llmsText(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
