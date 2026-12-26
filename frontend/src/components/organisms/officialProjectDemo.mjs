// Verified official developer-owned marketing/tutorial destinations. No embedded
// media, automatic third-party connections, or unverified project matching.
const DEMOS=new Map([
 ['rupyz',{packageId:'com.app.rupyz',href:'https://www.youtube.com/watch?v=OfL-QJj730E',label:'Watch official demo'}],
 ['kido protect parental control',{packageId:'com.kidoprotect.app',href:'https://www.kidoprotect.com/kids-safety-guides/',label:'Official video guide'}],
 ['magenative shopify app',{packageId:'com.magenative.app',href:'https://www.youtube.com/watch?v=66eONy08IzQ',label:'Watch official demo'}],
]);
export function officialProjectDemo(project){
 const entry=DEMOS.get(String(project?.project_name||project?.name||'').trim().toLowerCase());
 if(!entry)return null;
 try{const url=new URL(project.project_url||project.playstore_url);if(url.origin!=='https://play.google.com'||url.pathname!=='/store/apps/details'||url.searchParams.get('id')!==entry.packageId)return null;}
 catch{return null;}
 return {href:entry.href,label:entry.label};
}
