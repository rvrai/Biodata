export const normalizeProjects = (projects = []) => projects.map(p => ({
  ...p,
  project_name: p.project_name || p.name,
  project_description: p.project_description || p.description,
  project_tags: p.project_tags || p.tech_stack || [],
  project_url: p.project_url || p.playstore_url
}));
export const shouldLoadShowcase = (visible,intent,observed) => Boolean(intent || (observed && visible));
export const canEnhanceShowcase = (loaded,focused,opened) => Boolean(loaded && !focused && !opened);
