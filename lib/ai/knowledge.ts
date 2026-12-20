export type KnowledgeSource = { id: string; title: string; issuer: string; url: string; excerpt: string; keywords: string[] };

export const knowledgeBase: KnowledgeSource[] = [
 { id:"who-medication-safety", title:"Medication safety", issuer:"World Health Organization", url:"https://www.who.int/initiatives/medication-without-harm", excerpt:"Medication safety requires systems that reduce preventable medication-related harm. Patients and caregivers should keep an accurate medicine list, understand their medicines, and raise concerns with qualified health professionals.", keywords:["medication safety","medication error","patient safety","medicine list","harm"] },
 { id:"who-antimicrobial-resistance", title:"Antimicrobial resistance", issuer:"World Health Organization", url:"https://www.who.int/health-topics/antimicrobial-resistance", excerpt:"Antimicrobial resistance occurs when microorganisms change over time and no longer respond to medicines. Antimicrobials should be used responsibly and according to qualified clinical advice.", keywords:["antibiotic","antimicrobial","resistance","antibiotic stewardship"] },
 { id:"who-pharmacovigilance", title:"Pharmacovigilance and adverse drug reactions", issuer:"World Health Organization", url:"https://www.who.int/teams/regulation-prequalification/regulation-and-safety/pharmacovigilance", excerpt:"Pharmacovigilance involves detecting, assessing, understanding and preventing adverse effects or other medicine-related problems. Suspected adverse reactions should be assessed and reported through appropriate national systems.", keywords:["pharmacovigilance","adverse drug reaction","side effect","safety reporting"] },
 { id:"nafdac", title:"Medicines regulation and safety information", issuer:"National Agency for Food and Drug Administration and Control (Nigeria)", url:"https://www.nafdac.gov.ng/", excerpt:"NAFDAC is Nigeria's national regulator for medicines and related regulated products. Consult current official NAFDAC notices and product information for local regulatory and safety updates.", keywords:["nafdac","nigeria","regulation","registered medicine","counterfeit"] },
 { id:"who-quality-medicines", title:"Quality and safe use of medicines", issuer:"World Health Organization", url:"https://www.who.int/health-topics/medicines", excerpt:"Access to quality-assured medicines and their appropriate use are important to health. Medicine selection and use should be guided by qualified healthcare professionals and reliable product information.", keywords:["quality","medicine","formulation","pharmaceutics","drug delivery","stability"] },
 { id:"prm-consultancy", title:"360° PATIENTS' RIGHT MEDICINE LTD services", issuer:"360° PATIENTS' RIGHT MEDICINE LTD", url:"https://prmltd.vercel.app/#services", excerpt:"The consultancy provides pharmaceutical education, medicine information, medication safety education, pharmaceutical care support, pharmacy business advisory and consultation assistance. Individual clinical decisions are referred to the pharmacist or treating clinician.", keywords:["consultation","pharmacist","company","services","appointment","contact","pharmacy"] }
];

export function retrieveKnowledge(query: string) {
 const terms = query.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? [];
 const scored = knowledgeBase.map(source => {
  const haystack = [source.title, source.issuer, source.excerpt, ...source.keywords].join(" ").toLowerCase();
  const score = terms.reduce((n, term) => n + (haystack.includes(term) ? 1 : 0), 0);
  return { source, score };
 }).filter(item => item.score > 0).sort((a,b) => b.score-a.score).slice(0,3);
 return scored.map(item => item.source);
}
