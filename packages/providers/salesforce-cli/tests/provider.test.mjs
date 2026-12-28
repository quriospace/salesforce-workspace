import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import test from "node:test";
import { createSalesforceCliProvider } from "../src/index.mjs";
function fakeSpawn(payload){return (_cmd,args,opts)=>{assert.equal(opts.shell,false);assert.ok(args.includes("--json"));const c=new EventEmitter();c.stdout=new PassThrough();c.stderr=new PassThrough();c.kill=()=>{};queueMicrotask(()=>{c.stdout.end(JSON.stringify(payload));c.emit("close",0);});return c;};}
test("org list returns allowlisted org summaries",async()=>{const p=createSalesforceCliProvider({spawnImpl:fakeSpawn({status:0,result:{nonScratchOrgs:[{alias:"dev",id:"00D",accessToken:"SECRET"}]}})});const r=await p.listOrgs();assert.equal(r[0].alias,"dev");assert.equal(JSON.stringify(r).includes("SECRET"),false);});
test("paths cannot escape the Salesforce project root",async()=>{const p=createSalesforceCliProvider({spawnImpl:fakeSpawn({status:0,result:{}})});await assert.rejects(p.retrieveMetadata({targetOrg:"dev",manifest:"../secret.xml"}),/inside the Salesforce project/);});
test("SOQL provider accepts SELECT only and sanitizes output",async()=>{const p=createSalesforceCliProvider({spawnImpl:fakeSpawn({status:0,result:{records:[{Id:"1",accessToken:"SECRET"}]}})});const r=await p.queryData({targetOrg:"dev",soql:"SELECT Id FROM Account"});assert.equal(JSON.stringify(r).includes("SECRET"),false);await assert.rejects(p.queryData({targetOrg:"dev",soql:"DELETE Account"}),/Only SELECT/);});
test("deploy requires a manifest or source directory",async()=>{const p=createSalesforceCliProvider({spawnImpl:fakeSpawn({status:0,result:{}})});await assert.rejects(p.deployMetadata({targetOrg:"dev"}),/manifest or sourceDir/);});
