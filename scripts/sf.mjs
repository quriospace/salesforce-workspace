import { createSalesforceCliProvider } from "@salesforce-workspace/provider-salesforce-cli";
const commands = {
 "org.list": (p,a) => p.listOrgs(),
 "org.inspect": (p,a) => p.inspectOrg({targetOrg:a["target-org"]}),
 "metadata.discover": (p,a) => p.discoverMetadata({targetOrg:a["target-org"],metadataType:a["metadata-type"]}),
 "metadata.retrieve": (p,a) => p.retrieveMetadata({targetOrg:a["target-org"],manifest:a.manifest}),
 "metadata.diff": (p,a) => p.previewDeploy({targetOrg:a["target-org"],manifest:a.manifest,sourceDir:a["source-dir"]}),
 "metadata.validate": (p,a) => p.deployMetadata({targetOrg:a["target-org"],manifest:a.manifest,sourceDir:a["source-dir"],checkOnly:true}),
 "metadata.deploy": (p,a) => p.deployMetadata({targetOrg:a["target-org"],manifest:a.manifest,sourceDir:a["source-dir"],checkOnly:false}),
 "apex.execute": (p,a) => p.executeAnonymous({targetOrg:a["target-org"],apexFile:a["apex-file"]}),
 "apex.test": (p,a) => p.runApexTests({targetOrg:a["target-org"],tests:a.tests.split(",").map(x=>x.trim()),waitMinutes:a.wait?Number(a.wait):undefined}),
 "data.query": (p,a) => p.queryData({targetOrg:a["target-org"],soql:a.soql}),
 "diagnostics.logs": (p,a) => p.listApexLogs({targetOrg:a["target-org"],number:a.number?Number(a.number):10})
};
const allowed = {
 "org.list":[], "org.inspect":["target-org"], "metadata.discover":["target-org","metadata-type"],
 "metadata.retrieve":["target-org","manifest"], "metadata.diff":["target-org","manifest","source-dir"],
 "metadata.validate":["target-org","manifest","source-dir"], "metadata.deploy":["target-org","manifest","source-dir"],
 "apex.execute":["target-org","apex-file"], "apex.test":["target-org","tests","wait"],
 "data.query":["target-org","soql"], "diagnostics.logs":["target-org","number"]
};
const required = {
 "org.inspect":["target-org"], "metadata.discover":["target-org","metadata-type"], "metadata.retrieve":["target-org","manifest"],
 "metadata.diff":["target-org"], "metadata.validate":["target-org"], "metadata.deploy":["target-org"],
 "apex.execute":["target-org","apex-file"], "apex.test":["target-org","tests"], "data.query":["target-org","soql"], "diagnostics.logs":["target-org"]
};
function fail(message){process.stderr.write(JSON.stringify({status:"error",error:{code:"INVALID_INPUT",message}})+"\n");process.exit(2);}
const operation=process.argv[2], argv=process.argv.slice(3);
if(!commands[operation])fail("Unknown Salesforce operation: "+String(operation));
const args={};
for(let i=0;i<argv.length;i++){const token=argv[i];if(!token.startsWith("--"))fail("Unexpected argument: "+token);const key=token.slice(2);if(!allowed[operation].includes(key))fail("Unsupported option --"+key);if(args[key]!==undefined)fail("Duplicate option --"+key);const value=argv[++i];if(!value||value.startsWith("--"))fail("Option --"+key+" requires a value");args[key]=value;}
for(const key of required[operation]||[])if(!args[key])fail("Missing required option --"+key);
if(["metadata.diff","metadata.validate","metadata.deploy"].includes(operation)&&!args.manifest&&!args["source-dir"])fail("Supply --manifest or --source-dir.");
if(args.wait&&(!Number.isInteger(Number(args.wait))||Number(args.wait)<1||Number(args.wait)>60))fail("--wait must be 1..60.");
if(args.number&&(!Number.isInteger(Number(args.number))||Number(args.number)<1||Number(args.number)>100))fail("--number must be 1..100.");
const provider=createSalesforceCliProvider();
try{const result=await commands[operation](provider,args);process.stdout.write(JSON.stringify({status:"success",operation,result})+"\n");}
catch(error){process.stderr.write(JSON.stringify({status:"error",operation,error:{code:"SALESFORCE_OPERATION_FAILED",message:error.message}})+"\n");process.exitCode=1;}
