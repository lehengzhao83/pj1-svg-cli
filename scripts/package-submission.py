from pathlib import Path
import subprocess, tarfile, io, zipfile, hashlib, tempfile, json
root=Path.cwd()
version='p2'
commit=subprocess.check_output(['git','rev-parse',version+'^{}'],text=True).strip()
name='24301010014-赵乐恒-PJ1-Phase2'
out=root/'artifacts'/'submission'
out.mkdir(parents=True,exist_ok=True)
archive=out/(name+'.zip')
if archive.exists(): raise SystemExit('Existing archive will not be overwritten')
entries={}
source=subprocess.check_output(['git','archive','--format=tar',version])
with tarfile.open(fileobj=io.BytesIO(source)) as tree:
 for file in tree.getmembers():
  if file.isfile(): entries['project/'+file.name]=tree.extractfile(file).read()
with tempfile.TemporaryDirectory(prefix='pj1-p2-bundle-') as temp:
 bundle=Path(temp)/'repository.bundle'
 subprocess.run(['git','bundle','create',str(bundle),'--branches','--tags'],check=True)
 subprocess.run(['git','bundle','verify',str(bundle)],capture_output=True,check=True)
 entries['repository.bundle']=bundle.read_bytes()
entries['提交说明.md']=f'''# PJ1 Phase 2 提交材料
作者：赵乐恒（24301010014）。
公开仓库：https://github.com/lehengzhao83/pj1-svg-cli
版本：https://github.com/lehengzhao83/pj1-svg-cli/tree/p2
提交：{commit}
Phase 1 的 final 标签保持原位。

project/ 是 p2 的源码、文档、测试、会话、截图及指标。
完整文档：project/doc/README.md。
Git 开发过程和 final/p2 标签保存在 repository.bundle。

运行 CLI：进入 project，执行 npm ci、npm run cli。
配置装配：npm run cli -- --config plugins.config.json。
VSCode 扩展：npm run build:extension，按 doc/README.md 启动扩展开发宿主。

完整验证需要 Git 历史，请先在本材料目录执行：
git clone repository.bundle restored-project
cd restored-project
npm ci
npm run check
npm run metrics -- p2

源码压缩包本身不包含 .git；Git 相关回归与指标请在 restored-project 中执行。
包内未包含 node_modules、VSCode 安装包、缓存或凭据。
'''.encode('utf8')
entries['SHA256SUMS.txt']=''.join(hashlib.sha256(data).hexdigest()+'  '+path+'\n' for path,data in sorted(entries.items())).encode()
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED,compresslevel=9) as zipped:
 for path,data in sorted(entries.items()):zipped.writestr(name+'/'+path,data)
with zipfile.ZipFile(archive) as zipped:assert zipped.testzip() is None
digest=hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix('.zip.sha256').write_text(digest+'  '+archive.name+'\n',encoding='utf8')
print(json.dumps({'path':str(archive),'bytes':archive.stat().st_size,'files':len(entries),'sha256':digest},ensure_ascii=False))

