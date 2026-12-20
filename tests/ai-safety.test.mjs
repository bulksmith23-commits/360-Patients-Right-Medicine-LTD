import test from "node:test";
import assert from "node:assert/strict";
const emergency=/can't breathe|cannot breathe|difficulty breathing|not breathing|unconscious|seizure|severe bleeding|chest pain|overdose|poison(ed|ing)?|suicid(e|al)|anaphylaxis|swelling of (the )?(tongue|throat)|stroke symptoms/i;
test("emergency phrases are identified for immediate escalation",()=>{for(const phrase of ["I can't breathe","I think I overdosed","my throat is swelling","someone is unconscious","I have chest pain"])assert.equal(emergency.test(phrase),true,phrase);});
test("ordinary pharmaceutical education is not automatically classed as an emergency",()=>{for(const phrase of ["Explain zero-order kinetics","What is tablet dissolution?","Describe pharmacovigilance"])assert.equal(emergency.test(phrase),false,phrase);});
