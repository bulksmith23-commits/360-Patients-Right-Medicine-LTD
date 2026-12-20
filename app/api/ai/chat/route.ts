import { NextRequest, NextResponse } from "next/server";
import { retrieveKnowledge } from "../../../../lib/ai/knowledge";

export const runtime = "nodejs";
const emergencyPattern = /can't breathe|cannot breathe|difficulty breathing|not breathing|unconscious|seizure|severe bleeding|chest pain|overdose|poison(ed|ing)?|suicid(e|al)|anaphylaxis|swelling of (the )?(tongue|throat)|stroke symptoms/i;
const personalTreatmentPattern = /what dose should (i|my|he|she|they)|how much should (i|my|he|she|they) take|prescribe|change my dose|stop taking my|diagnose me|what medicine should i take/i;
const rateBuckets = new Map<string,{count:number; reset:number}>();
const clinicalDecisionPattern = /(?:what|which) (?:dose|dosage|medicine|drug|treatment) should (?:i|my child|my baby|my mother|my father)|should i (?:take|stop|increase|decrease)|can i take .* with|is it safe for me to take/i;
const systemPrompt = `You are the 360° PATIENTS' RIGHT MEDICINE LTD Pharmaceutical Education Assistant. You are an AI educational and website-support assistant, never a pharmacist, doctor, prescriber, or emergency service.

Answer pharmaceutical science questions at an advanced university/professional education level when appropriate: pharmaceutics, formulation, excipients, dosage forms, stability, biopharmaceutics, pharmacokinetics, pharmacodynamics, pharmaceutical calculations, pharmacology, medication safety, pharmacovigilance, and pharmacy practice. Explain assumptions, units, equations and limitations. Do not invent facts, references, guidelines, or source details. If the question needs current or patient-specific clinical information, say so.

For patient-specific diagnosis, treatment selection, dose selection/adjustment, prescription changes, pregnancy/child-specific advice, complex interactions, or interpretation requiring clinical context: do not make the decision. Give safe general education and direct the person to speak with the company's pharmacist or their treating clinician. Always include a short invitation to contact the pharmacist for personal advice: Telegram https://t.me/PRMLTD or patientsrightmedicineltd@gmail.com.

For emergencies or suspected overdose, poisoning, severe allergic reaction, breathing difficulty, chest pain, seizure, unconsciousness, stroke symptoms, or suicidal crisis: tell the person to seek emergency medical help immediately and not wait for this chat or a Telegram/email reply. For Nigeria, direct them to the nearest emergency department or local emergency services. Do not delay with questions.

Do not claim to have examined a patient, accessed medical records, or verified an individual's medicines. Never request names, addresses, account details, passwords, or unnecessary sensitive health data. Do not provide instructions to misuse medicines, evade prescription controls, or make dangerous substances.

Use only the retrieved reference excerpts as supporting source material. If no retrieved source directly supports a claim, answer from general knowledge without attaching a source citation. State clearly that educational answers do not replace professional assessment. Be calm, respectful, clear and concise.`;

export async function POST(request: NextRequest) {
 const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
 const now = Date.now();
 const bucket = rateBuckets.get(ip);
 if (bucket && bucket.reset > now && bucket.count >= 12) return NextResponse.json({error:"Too many requests. Please wait a minute and try again."},{status:429});
 if (!bucket || bucket.reset <= now) rateBuckets.set(ip,{count:1,reset:now+60_000}); else bucket.count++;
 try {
  const rawBody = await request.text();
  if (rawBody.length > 24_000) return NextResponse.json({error:"This message is too large. Please shorten it and try again."},{status:413});
  const body = JSON.parse(rawBody);
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length || messages.length > 20) return NextResponse.json({error:"Please send a valid conversation."},{status:400});
  const clean = messages.map((m:any)=>({role:m.role==="assistant"?"assistant":"user",content:typeof m.content==="string"?m.content.slice(0,5000):""})).filter((m:any)=>m.content.trim());
  const latest = [...clean].reverse().find((m:any)=>m.role==="user")?.content ?? "";
  if (!latest || latest.length > 4000) return NextResponse.json({error:"Your message is empty or too long."},{status:400});
  if (emergencyPattern.test(latest)) return NextResponse.json({answer:"This may be an emergency. Please seek urgent medical help now: go to the nearest emergency department or contact your local emergency services. Do not wait for a reply from this assistant, Telegram or email. If poisoning or overdose is suspected, take the medicine packaging with you if it is safe to do so.",sources:[],urgent:true});
  if (clinicalDecisionPattern.test(latest)) return NextResponse.json({answer:"I can explain general pharmaceutical principles, but I cannot determine a personal medicine, dose, dose change or combination. Please contact the pharmacist at 360° PATIENTS' RIGHT MEDICINE LTD for an individual assessment, or speak with your treating clinician. Telegram: https://t.me/PRMLTD · Email: patientsrightmedicineltd@gmail.com",sources:[],urgent:false,referToPharmacist:true});
  if (!process.env.AI_GATEWAY_API_KEY) return NextResponse.json({error:"The AI service is not configured yet. Please contact the pharmacist by Telegram or email."},{status:503});
  const sources = retrieveKnowledge(latest);
  const referenceContext = sources.map(s=>`[Source: ${s.title} — ${s.issuer}] ${s.excerpt} (${s.url})`).join("\n");
  const upstream = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions",{
   method:"POST",headers:{Authorization:`Bearer ${process.env.AI_GATEWAY_API_KEY}`,"Content-Type":"application/json"},
   body:JSON.stringify({model:"openai/gpt-5-mini",messages:[{role:"system",content:systemPrompt+"\n\nRetrieved reference excerpts (use only if relevant):\n"+(referenceContext||"No matching knowledge-base excerpts were retrieved.")},...clean],temperature:0.3,max_tokens:1200}),
   signal:AbortSignal.timeout(45_000)
  });
  if(!upstream.ok){const detail=await upstream.text();console.error("AI Gateway error",upstream.status,detail.slice(0,500));return NextResponse.json({error:"The assistant is temporarily unavailable. Please try again or contact the pharmacist directly."},{status:502});}
  const data=await upstream.json();
  const answer=data.choices?.[0]?.message?.content;
  if(typeof answer!=="string"||!answer.trim())return NextResponse.json({error:"The assistant returned an empty response. Please try again."},{status:502});
  return NextResponse.json({answer,sources:sources.map(s=>({title:s.title,issuer:s.issuer,url:s.url})),urgent:false});
 } catch(error) { console.error("AI chat failure",error);return NextResponse.json({error:"Something went wrong. Please try again or contact the pharmacist."},{status:500});}
}
