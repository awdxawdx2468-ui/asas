// أسس — حذف الحساب من داخل التطبيق (شرط Google Play). function جديدة مستقلة، verify_jwt = true.
// المالك: يحذف المكتب كله (بياناته وصوره وكل مستخدميه). الموظف: يحذف حسابه فقط.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who } = await admin.auth.getUser(jwt);
  if (!who?.user) return json({ error: "auth", msg: "يرجى تسجيل الدخول من جديد" }, 401);
  let b: any = {}; try { b = await req.json(); } catch (_) {}
  const uid = who.user.id;
  const { data: me } = await admin.from("asas_members").select("org_id,role,phone").eq("user_id", uid).limit(1).maybeSingle();
  if (!me) return json({ error: "nomember", msg: "لا يوجد حساب" }, 404);
  const typed = String(b.confirm || "").replace(/\D/g, "").replace(/^0+/, "");
  const mine = String(me.phone || "").replace(/\D/g, "").replace(/^0+/, "");
  if (!mine || typed !== mine) return json({ error: "confirm", msg: "اكتب رقم هاتفك بالضبط للتأكيد" }, 400);
  const { data: adms } = await admin.from("asas_admins").select("phone");
  if ((adms || []).some((a: any) => String(a.phone).replace(/\D/g, "").replace(/^0+/, "") === mine))
    return json({ error: "self", msg: "لا يمكن حذف حساب الإدارة من هنا" }, 400);

  if (me.role !== "owner") { // موظف: حسابه فقط
    await admin.from("asas_members").delete().eq("org_id", me.org_id).eq("user_id", uid);
    await admin.auth.admin.deleteUser(uid);
    return json({ ok: true });
  }
  const org = me.org_id;
  const { data: ms } = await admin.from("asas_members").select("user_id").eq("org_id", org);
  for (;;) { // صور الوصولات
    const { data: files } = await admin.storage.from("asas-receipts").list(org, { limit: 1000 });
    if (!files || !files.length) break;
    await admin.storage.from("asas-receipts").remove(files.map((f: any) => `${org}/${f.name}`));
    if (files.length < 1000) break;
  }
  const { error } = await admin.from("asas_orgs").delete().eq("id", org);
  if (error) return json({ error: "delete", msg: "تعذّر الحذف" }, 500);
  for (const m of ms || []) await admin.auth.admin.deleteUser(m.user_id);
  // الرقم يبقى في asas_phones حتى لا يأخذ تجربة مجانية جديدة
  return json({ ok: true });
});
