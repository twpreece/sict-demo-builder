// Thin Table API client (always display_value=all, always the session token).
const H = () => ({ "Content-Type": "application/json", Accept: "application/json", "X-UserToken": (window as any).g_ck });

export async function listRows(table: string, query = "", fields = "", limit = 20) {
  const url = `/api/now/table/${table}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=${encodeURIComponent(query)}${fields ? "&sysparm_fields=" + fields : ""}`;
  const r = await fetch(url, { headers: H() });
  return (await r.json()).result || [];
}
export async function getRow(table: string, id: string) {
  const r = await fetch(`/api/now/table/${table}/${id}?sysparm_display_value=all`, { headers: H() });
  return (await r.json()).result;
}
export async function createRow(table: string, body: any) {
  const r = await fetch(`/api/now/table/${table}?sysparm_display_value=all`, { method: "POST", headers: H(), body: JSON.stringify(body) });
  return (await r.json()).result;
}
export async function updateRow(table: string, id: string, body: any) {
  const r = await fetch(`/api/now/table/${table}/${id}?sysparm_display_value=all`, { method: "PATCH", headers: H(), body: JSON.stringify(body) });
  return (await r.json()).result;
}
export const val = (f: any) => (f && typeof f === "object" ? f.value : f) ?? "";
export const disp = (f: any) => (f && typeof f === "object" ? f.display_value : f) ?? "";
