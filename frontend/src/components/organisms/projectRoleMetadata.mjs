// Owner-approved portfolio contribution facts, for the built-in offline snapshot only.
// No external project records or database IDs; live backend remains authoritative.
const PUBLIC_FALLBACK_FACTS = new Map([
  ['Rupyz', ['Lead Developer',10]],
  ['HappyMob', ['Developer',1]],
  ['Kido Protect Parental Control', ['Accessibility Developer',15]],
  ['DolledUp', ['Developer',4]],
  ['Magenative Shopify App', ['Team Leader/Developer',5]],
  ['WooCommerce mobile development', ['Solo Developer',1]],
  ['Classical Archive', ['Developer',2]],
]);
export function withPublicFallbackMetadata(project) {
  const facts=PUBLIC_FALLBACK_FACTS.get(project.project_name||project.name);
  return facts ? {...project,role:facts[0],team_size:facts[1]} : project;
}
export function projectFacts(project) {
  const result=[];
  if(typeof project?.role==='string'&&project.role.trim())result.push({label:'My Role',value:project.role});
  const team=Number(project?.team_size);
  if(Number.isInteger(team)&&team>0)result.push({label:'Team Size',value:team+' person(s)'});
  return result;
}
