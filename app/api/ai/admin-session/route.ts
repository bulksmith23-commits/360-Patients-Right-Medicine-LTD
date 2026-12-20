import {NextRequest,NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
export async function GET(req:NextRequest){const raw=req.cookies.get("prm_admin")?.value||"";const [expires,sig]=raw.split(".");const secret=process.env.PRM_SESSION_SECRET;let ok=false;if(secret&&expires&&sig&&Number(expires)>Date.now()){const expected=createHmac("sha256",secret).update(expires).digest("hex");const a=Buffer.from(sig);const b=Buffer.from(expected);ok=a.length===b.length&&timingSafeEqual(a,b);}return NextResponse.json({authenticated:ok});}
