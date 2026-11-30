// Origin File: pure report assembly. No storage, publication, or network access.
export const CHAPTERS = Object.freeze([
'tropical','sidereal','draconic','architecture','human_design','numerology',
'tarot','shadow','the_lie','wound_cycle','integration','synthesis'
]);
const SYSTEMS = ['tropical','sidereal','draconic','human_design','numerology','tarot'];
export function assembleOriginFile({caseId, calculations, findings} = {}) {
  if (typeof caseId !== 'string' || !/^OF-[A-Z0-9-]+$/.test(caseId)) throw new Error('Invalid private case ID');
  if (!Array.isArray(calculations) || !Array.isArray(findings)) throw new Error('Calculation and finding records required');
  for (const system of SYSTEMS) {
    const rows = calculations.filter(x => x?.system === system);
    if (rows.length !== 1 || rows[0].status !== 'VERIFIED' || !rows[0].id || !rows[0].method || !rows[0].source) throw new Error('Missing verified calculation or correspondence: '+system);
  }
  const ids = new Set(calculations.filter(x=>x?.status==='VERIFIED' && x.id).map(x=>x.id));
  const chapters = CHAPTERS.map(key=>{
    const rows = findings.filter(x=>x?.chapter===key && x.status==='ACCEPTED');
    if (!rows.length) throw new Error('Missing accepted chapter: '+key);
    return {key,sections:rows.map(x=>{
      if (typeof x.text!=='string' || !x.text.trim() || !Array.isArray(x.calculationRefs) || !x.calculationRefs.length || x.calculationRefs.some(id=>!ids.has(id))) throw new Error('Invalid finding references: '+key);
      if (!['SYMBOLIC_INTERPRETATION','REFLECTIVE_HYPOTHESIS','CALCULATION','INTEGRATION_EXERCISE'].includes(x.kind)) throw new Error('Invalid finding classification');
      if (['shadow','the_lie','wound_cycle'].includes(key) && x.kind!=='REFLECTIVE_HYPOTHESIS') throw new Error('Reflective hypothesis required: '+key);
      return {kind:x.kind,text:x.text,calculationRefs:[...x.calculationRefs]};
    })};
  });
  return {schemaVersion:'origin-file-0.1',caseId,visibility:'PRIVATE',status:'DRAFT_REVIEW_REQUIRED',publishable:false,chapters};
}
// Caller must authenticate, load trusted persisted records, verify provenance,
// and enforce private storage. Status flags alone are not proof of accuracy.
