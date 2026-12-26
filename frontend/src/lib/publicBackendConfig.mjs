// Validate only public client configuration shape; Supabase owns authentication
// and server-side authorization. No secret/service-role credential belongs here.
export function validPublicBackendConfig({url,key}={}) {
  if(typeof url!=='string'||typeof key!=='string'||!url||!key)return false;
  try { const parsed=new URL(url);if(parsed.protocol!=='https:'||!parsed.hostname||parsed.username||parsed.password||parsed.search||parsed.hash)return false; }
  catch { return false; }
  if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))return true;
  const parts=key.split('.');if(parts.length!==3)return false;
  try {const payload=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));return payload.role==='anon';}catch{return false;}
}
export function selectBackendClient(config,{createReal,createPreview}) {
  if(config.readOnly||!validPublicBackendConfig(config))return createPreview();
  return createReal(config.url,config.key);
}
