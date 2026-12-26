/** A project is public only with explicit approval.
 * Authorization remains entirely server-side through content_entries RLS. */
export const projectPublicationStatus=project=>project?.approved===true?'Public':'Private';

export async function setProjectPublication(client,project,approved,now=()=>new Date().toISOString()){
 if(!project?.id||typeof approved!=='boolean'||(project.approved===true)===approved){
  throw new Error('Project publication state is invalid or unchanged.');
 }
 const previous=project.approved??null;
 let query=client.from('content_entries').update({approved,updated_at:now()})
  .eq('id',project.id).eq('section','project').is('deleted_at',null);
 // Do not clobber another editor or restore a previously deleted project.
 query=previous===null?query.is('approved',null):query.eq('approved',previous);
 const {data,error}=await query.select('id,approved').maybeSingle();
 if(error)throw new Error(error.message||'Publication change was rejected.');
 if(!data||data.id!==project.id||data.approved!==approved){
  throw new Error('Publication change could not be verified; refresh and try again.');
 }
 return data;
}
