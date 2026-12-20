import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "@/db";
import { households as h } from "@/db/schema";
import { eq, and, or, gt, isNull, ne } from "drizzle-orm";
export const dynamic = "force-dynamic";
const send = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  const user = await getChatGPTUser();
  if (
    !user ||
    req.headers.get("x-log") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return send({ message: "Oturum gerekli." }, 401);
  const uid = user.userId,
    db = getDb();
  const input = (await req.json().catch(() => null)) as {
    action?: string;
    code?: string;
  } | null;
  const find = () =>
    db
      .select()
      .from(h)
      .where(or(eq(h.host, uid), eq(h.guest, uid)))
      .get();
  const row = await find();
  const fail = () =>
    send(
      {
        message:
          "Eşleştirme durumu değişti veya kod geçersiz. Ayarları yeniden açın.",
      },
      409,
    );
  if (input?.action === "stop") {
    if (!row) return fail();
    await db
      .delete(h)
      .where(and(eq(h.host, row.host), eq(h.link, row.link)))
      .run();
  } else if (input?.action === "start") {
    if (row && (row.guest || row.host !== uid)) return fail();
    const values = {
      host: uid,
      code: crypto.randomUUID(),
      link: crypto.randomUUID(),
      until: Date.now() + 600000,
    };
    const created = await db
      .insert(h)
      .values(values)
      .onConflictDoUpdate({
        target: h.host,
        set: values,
        setWhere: isNull(h.guest),
      })
      .returning({ id: h.link });
    if (!created.length) return fail();
  } else if (input?.action === "join") {
    if (row || typeof input.code !== "string" || input.code.length !== 36)
      return fail();
    const result = await db
      .update(h)
      .set({ guest: uid, code: null, until: 0 })
      .where(
        and(
          eq(h.code, input.code),
          gt(h.until, Date.now()),
          isNull(h.guest),
          ne(h.host, uid),
        ),
      )
      .returning({ id: h.link });
    if (!result.length) return fail();
  }
  const state = await find();
  if (!state) return send({ mode: "none" });
  if (state.guest) return send({ mode: state.host === uid ? "host" : "guest" });
  if (state.until < Date.now()) return send({ mode: "expired" });
  return send({ mode: "pending", code: state.code });
}
