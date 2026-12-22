// Gemini (Google), offre gratuite de l'API : même assistant que Claude, avec un autre modèle.
// coeur.mjs parle le format de Claude (blocs text / tool_use / tool_result) ; ce module le traduit pour
// l'API generateContent de Gemini, puis traduit la réponse dans l'autre sens.
//
// Gemini renvoie des « signatures de réflexion » (thoughtSignature) attachées à certaines parties de sa
// réponse ; elles doivent lui être renvoyées telles quelles aux tours suivants. Chaque bloc garde donc la
// partie d'origine dans un champ « gemini », et les parties sans texte utile deviennent un bloc
// { type: "gemini" } que coeur.mjs ignore.

export const MODELE_GEMINI = "gemini-3.5-flash-lite";   // modèle Flash-Lite gratuit ; autre choix : variable GEMINI_MODELE
const API = "https://generativelanguage.googleapis.com/v1beta/models";

export class ErreurGemini extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

// Schéma JSON des outils : Gemini n'a pas besoin de « additionalProperties » (le serveur vérifie chaque plat).
function schemaGemini(s) {
  if (Array.isArray(s)) return s.map(schemaGemini);
  if (!s || typeof s !== "object") return s;
  const { additionalProperties, ...reste } = s;
  return Object.fromEntries(Object.entries(reste).map(([k, v]) => [k, k === "enum" || k === "required" ? v : schemaGemini(v)]));
}

const texteDe = (c) => (typeof c === "string" ? c : (c || []).map((b) => b.text || "").join("\n"));

// Conversation au format Claude → contenus Gemini.
export function versGemini(messages) {
  const nomsAppels = new Map();                      // id d'appel d'outil → nom de l'outil
  const contents = [];
  for (const m of messages) {
    const blocs = typeof m.content === "string" ? [{ type: "text", text: m.content }] : m.content || [];
    const parts = [];
    if (m.role === "assistant") {
      for (const b of blocs) {
        if (b.type === "tool_use") nomsAppels.set(b.id, b.name);
        if (b.gemini) parts.push(b.gemini);
        else if (b.type === "text" && b.text) parts.push({ text: b.text });
        else if (b.type === "tool_use") parts.push({ functionCall: { name: b.name, args: b.input || {} } });
        // Blocs de réflexion de Claude (thinking) : ignorés, Gemini ne peut pas les lire.
      }
      if (parts.length) contents.push({ role: "model", parts });
    } else {
      for (const b of blocs) {
        if (b.type === "text" && b.text) parts.push({ text: b.text });
        if (b.type === "tool_result") {
          const appel = String(b.tool_use_id || "");
          parts.push({ functionResponse: {
            ...(appel.startsWith("gemini_") ? {} : { id: appel }),
            name: nomsAppels.get(appel) || "ajouter_au_panier",
            response: b.is_error ? { error: texteDe(b.content) } : { resultat: texteDe(b.content) },
          } });
        }
      }
      if (parts.length) contents.push({ role: "user", parts });
    }
  }
  return contents;
}

const REFUS = new Set(["SAFETY", "RECITATION", "LANGUAGE", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII"]);

// Réponse Gemini → réponse au format Claude ({ content, stop_reason }).
export function depuisGemini(d) {
  if (d?.promptFeedback?.blockReason || d?.blockReason) return { content: [], stop_reason: "refusal" };
  const c = d?.candidates?.[0];
  if (!c) return { content: [], stop_reason: "refusal" };
  if (c.finishReason === "MISSING_THOUGHT_SIGNATURE") throw new ErreurGemini(400, "signature de réflexion manquante", "historique");
  if (REFUS.has(c.finishReason)) return { content: [], stop_reason: "refusal" };
  const parts = c.content?.parts || [];
  let n = 0;
  const content = parts.map((p) => {
    if (p.functionCall) {
      const id = p.functionCall.id || `gemini_${Date.now().toString(36)}_${n++}`;
      return { type: "tool_use", id, name: p.functionCall.name, input: p.functionCall.args || {}, gemini: p };
    }
    if (typeof p.text === "string" && !p.thought) return { type: "text", text: p.text, gemini: p };
    return { type: "gemini", gemini: p };            // réflexion ou signature seule
  });
  const utile = content.some((b) => b.type === "tool_use" || (b.type === "text" && b.text.trim()));
  // Coupée, mal formée ou vide : coeur.mjs demande au client de reformuler, sans garder ce tour.
  if (c.finishReason === "MAX_TOKENS" || !utile || (c.finishReason && !["STOP", "FINISH_REASON_UNSPECIFIED"].includes(c.finishReason) && !content.some((b) => b.type === "tool_use"))) {
    return { content: [], stop_reason: "max_tokens" };
  }
  return { content, stop_reason: content.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn" };
}

export async function appelerGemini({ cle, modele = MODELE_GEMINI, systeme, outils, messages, fetch = globalThis.fetch }) {
  const corps = {
    systemInstruction: { parts: [{ text: systeme }] },
    contents: versGemini(messages),
    tools: [{ functionDeclarations: outils.map((o) => ({ name: o.name, description: o.description, parametersJsonSchema: schemaGemini(o.input_schema) })) }],
    toolConfig: { functionCallingConfig: { mode: "AUTO" } },
    // Réflexion courte : assez pour additionner les prix, sans entamer le quota gratuit.
    generationConfig: { maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: "LOW" } },
  };
  const r = await fetch(`${API}/${encodeURIComponent(modele)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": cle },   // la clé ne passe pas dans l'adresse
    body: JSON.stringify(corps),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErreurGemini(r.status, d?.error?.message || `HTTP ${r.status}`, d?.error?.status);
  return depuisGemini(d);
}

// Conversation commencée avec Gemini puis envoyée à Claude : on retire ce que Claude refuserait.
export function nettoyerPourClaude(messages) {
  return messages.map((m) => (Array.isArray(m.content)
    ? { ...m, content: m.content.filter((b) => b.type !== "gemini").map(({ gemini, ...b }) => b) }
    : m)).filter((m) => typeof m.content === "string" || m.content.length);
}
