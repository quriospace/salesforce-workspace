import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
const root=new URL("../",import.meta.url);
const manifest=JSON.parse(await readFile(new URL("package.json",root),"utf8"));
const catalog=JSON.parse(await readFile(new URL("commands/catalog.json",root),"utf8"));
const failures=[];
if(manifest.creatorWorkspace?.contractVersion!==1)failures.push("Root Creator Workspace contractVersion must be 1.");
if(!manifest.creatorWorkspace.workspaces?.some(x=>x.repository==="quriospace/creator-workspace"))failures.push("Creator Workspace registration is missing.");
for(const entry of catalog.commands){
 const script=entry.npm;
 if(!script||!manifest.scripts?.[script])failures.push("Command "+entry.id+" has no matching root npm script.");
}
for(const category of ["capabilities","providers","integrations"]){
 let entries=[];try{entries=await readdir(new URL("packages/"+category+"/",root),{withFileTypes:true});}catch{continue;}
 for(const item of entries.filter(x=>x.isDirectory())){
  const base=join(new URL("packages/"+category+"/",root).pathname,item.name);
  try{
   const pkg=JSON.parse(await readFile(join(base,"package.json"),"utf8"));
   if(!pkg.name||!pkg.exports?.["."]||!pkg.scripts?.test)failures.push(category+"/"+item.name+": missing name, root export or test script.");
   if(!pkg.creatorWorkspaceValidation?.groups?.must?.length)failures.push(category+"/"+item.name+": missing required validation metadata.");
   if(category==="capabilities"&&!pkg.creatorWorkspaceCapability)failures.push(category+"/"+item.name+": missing capability metadata.");
   if(category==="providers"&&!pkg.salesforceWorkspaceProvider)failures.push(category+"/"+item.name+": missing Salesforce provider metadata.");
  }catch(error){failures.push(category+"/"+item.name+": "+error.message);}
 }
}
if(failures.length){process.stderr.write(failures.map(x=>"- "+x).join("\n")+"\n");process.exitCode=1;}
else process.stdout.write("Workspace package metadata and command catalog are valid.\n");
