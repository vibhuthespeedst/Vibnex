import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function GET(req, context) {
  const { params } = await context;
  const code = params.code;

  const { data, error } = await supabase
    .from("links")
    .select("original_url")
    .eq("short_code", code)
    .single();

  if (error || !data) {
    // Serve the "doesn't exist" page with the 404 status instead of a blank page
    const page = await fetch(new URL("/undefined", req.url)).catch(() => null);
    return new Response(page?.body ?? null, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: data.original_url,
    },
  });
}
