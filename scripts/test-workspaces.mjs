import { readdir } from "node:fs/promises";
import { spawn } from "node:child_process";
const base=new URL("../packages/",import.meta.url), packages=[];
for(const group of ["capabilities","providers","integrations"]){let entries=[];try{entries=await readdir(new URL(group+"/",base),{withFileTypes:true});}catch{}for(const e of entries.filter(x=>x.isDirectory()))packages.push(new URL(group+"/"+e.name+"/tests/",base));}
if(!packages.length)throw new Error("No package tests discovered.");
for(const cwd of packages){const child=spawn(process.execPath,["--test"],{cwd,stdio:"inherit",shell:false});const code=await new Promise((resolve,reject)=>{child.on("error",reject);child.on("close",resolve);});if(code!==0)process.exit(code||1);}
process.stdout.write("All "+packages.length+" package test suites passed.\n");
