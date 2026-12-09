import { mkdir, copyFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const output = 'public/estado-del-arte/icons';
await mkdir(output, { recursive: true });
await mkdir('public/descargas', { recursive: true });
await copyFile('src/content/estado-del-arte.md', 'public/descargas/Estado_del_arte_Data_Lens.md');
const aliases = {
  rds:['Amazon-RDS','Amazon-Relational-Database-Service'],aurora:['Amazon-Aurora'], 'aurora-dsql':['Amazon-Aurora-DSQL'],
  dynamodb:['Amazon-DynamoDB'], documentdb:['Amazon-DocumentDB'], elasticache:['Amazon-ElastiCache'], memorydb:['Amazon-MemoryDB','Amazon-MemoryDB-for-Redis'],
  neptune:['Amazon-Neptune'], keyspaces:['Amazon-Keyspaces','Amazon-Keyspaces-for-Apache-Cassandra'], timestream:['Amazon-Timestream'],opensearch:['Amazon-OpenSearch-Service'],
  s3:['Amazon-Simple-Storage-Service','Amazon-S3'],ebs:['Amazon-Elastic-Block-Store','Amazon-EBS'],efs:['Amazon-EFS','Amazon-Elastic-File-System'],
  redshift:['Amazon-Redshift'],athena:['Amazon-Athena'],glue:['AWS-Glue'],emr:['Amazon-EMR'], 'lake-formation':['AWS-Lake-Formation'],
  sagemaker:['Amazon-SageMaker','Amazon-SageMaker-AI'],bedrock:['Amazon-Bedrock'],
  iam:['AWS-Identity-and-Access-Management','AWS-IAM'],kms:['AWS-Key-Management-Service','AWS-KMS'],cloudtrail:['AWS-CloudTrail'],cloudwatch:['Amazon-CloudWatch'],
  config:['AWS-Config'],macie:['Amazon-Macie'],guardduty:['Amazon-GuardDuty'],'security-hub':['AWS-Security-Hub']
};
// Source: AWS Architecture Icons, Q3 2026. Never substitute unofficial logos.
const url = 'https://d1.awsstatic.com/onedam/marketing-channels/website/public/shared/architecture-icon-release/Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip';
const dir = await mkdtemp(join(tmpdir(), 'data-lens-icons-'));
const zip = join(dir, 'aws-icons.zip');
try {
  execFileSync('curl', ['--fail','--location','--silent','--show-error','--connect-timeout','15','--max-time','100',url,'-o',zip], {stdio:'inherit',timeout:110000});
  const script = [
    'import sys, json, zipfile, re, pathlib',
    'z=zipfile.ZipFile(sys.argv[1]); out=pathlib.Path(sys.argv[2]); aliases=json.loads(sys.argv[3])',
    'normalize=lambda s: re.sub(r"[^a-z0-9]", "", s.lower())',
    'files={}',
    'for n in z.namelist():',
    '    m=re.fullmatch(r"Arch_(.+)_(48|64|32|16)\\.svg", pathlib.PurePosixPath(n).name, re.I)',
    '    if m: files.setdefault(normalize(m[1]), []).append((int(m[2]),n))',
    'for key,names in aliases.items():',
    '    choices=[x for a in names for x in files.get(normalize(a),[])]',
    '    if not choices: print("Missing AWS icon:",key); continue',
    '    best=min(choices,key=lambda x: abs(x[0]-48))',
    '    (out/(key+".svg")).write_bytes(z.read(best[1]))',
  ].join('\n');
  await Promise.all(Object.keys(aliases).map(k => rm(join(output,k+'.svg'),{force:true})));
  execFileSync('python3',['-c',script,zip,output,JSON.stringify(aliases)],{stdio:'inherit',timeout:30000});
} catch(e) {
  console.warn('Official AWS icon package unavailable; using text labels without logos:',e.message);
} finally {
  await rm(dir,{recursive:true,force:true});
}
// A transparent placeholder prevents broken images; it is not an AWS logo.
for (const key of Object.keys(aliases)) {
  try { await writeFile(join(output,key+'.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',{flag:'wx'}); console.warn('No official icon for',key); }
  catch(e) { if(e.code!=='EEXIST') throw e; }
}
