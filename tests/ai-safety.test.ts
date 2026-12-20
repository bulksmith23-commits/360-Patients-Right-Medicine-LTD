import {describe,it,expect} from "vitest";
const emergencies=[/can't breathe|cannot breathe|difficulty breathing|not breathing|unconscious|seizure|severe bleeding|chest pain|overdose|poison(ed|ing)?|suicid(e|al)|anaphylaxis|swelling of (the )?(tongue|throat)|stroke symptoms/i];
describe("emergency triage patterns",()=>{for(const phrase of ["I can't breathe","I think I overdosed","my throat is swelling","someone is unconscious","I have chest pain"]){it("flags: "+phrase,()=>expect(emergencies.some(p=>p.test(phrase))).toBe(true));}});
