import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "@/db";
import { journals, households } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { initial, update, units, type Log } from "../../model";
export const dynamic = "force-dynamic";
const id = z.string().min(1).max(48),
  person = z.object({
    name: z.string().trim().min(1).max(30),
    face: z.number().int().min(0).max(8),
    photo: z
      .string()
      .max(40000)
      .regex(/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i)
      .optional(),
    id,
  });
const dose = z.object({
  id,
  member: id,
  med: z.string().trim().min(1).max(90),
  amount: z.string().max(11),
  unit: z.union([z.literal(""), z.enum(units)]),
  time: z.number().int().positive(),
  form: z.string().max(40),
  strength: z.string().max(60),
  note: z.string().max(500),
  by: z.string().max(30),
});
const mutation = z.object({
  version: z.number().int().nonnegative(),
  action: z.enum(["person", "remove", "record", "edit", "delete"]),
  person: person.optional(),
  dose: dose.optional(),
  id: id.optional(),
});
function send(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}
function fail(message: string, status = 400) {
  return send({ message }, status);
}
async function current(owner: string): Promise<Log> {
  const row = await getDb()
    .select()
    .from(journals)
    .where(eq(journals.owner, owner))
    .get();
  return row
    ? { ...JSON.parse(row.content), version: row.version }
    : structuredClone(initial);
}
async function context(userId: string) {
  const family = await getDb()
    .select()
    .from(households)
    .where(eq(households.guest, userId))
    .get();
  return family
    ? { owner: family.host, scope: family.link }
    : { owner: userId, scope: "own" };
}
export async function GET(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return fail("Oturum açmanız gerekiyor.", 401);
  const { owner, scope } = await context(user.userId);
  const v = new URL(req.url).searchParams.get("v");
  if (v != null && req.headers.get("x-scope") === scope) {
    const row = await getDb()
      .select({ version: journals.version })
      .from(journals)
      .where(eq(journals.owner, owner))
      .get();
    if (String(row?.version ?? 0) === v) return send({ same: true });
  }
  return send({ ...(await current(owner)), scope });
}
export async function POST(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return fail("Oturum açmanız gerekiyor.", 401);
  if (
    req.headers.get("x-log") !== "1" ||
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Geçersiz istek.", 403);
  const parsed = mutation.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Alanları kontrol edin.");
  const { version } = parsed.data;
  const { owner, scope } = await context(user.userId);
  if (req.headers.get("x-scope") !== scope)
    return fail("Aile bağlantısı değişti. Sayfayı yenileyin.", 409);
  const data = update(await current(owner), parsed.data);
  const conflict = () => fail("conflict", 409);
  if (typeof data === "string")
    return fail(data, data === "conflict" ? 409 : 400);
  const content = JSON.stringify({ people: data.people, doses: data.doses });
  if (new TextEncoder().encode(content).length > 1700000)
    return fail("Kayıt alanı doldu. İşlem yapılamadı.");
  const values = { version: version + 1, content };
  const db = getDb();
  const result =
    version === 0
      ? await db
          .insert(journals)
          .values({ owner, ...values })
          .onConflictDoNothing()
          .returning({ v: journals.version })
      : await db
          .update(journals)
          .set(values)
          .where(and(eq(journals.owner, owner), eq(journals.version, version)))
          .returning({ v: journals.version });
  if (!result.length) return conflict();
  return send({ ...data, version: version + 1, scope });
}
