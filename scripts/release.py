#!/usr/bin/env python3
"""Build the local release exclusively from reviewed paths and their approved bytes."""
import hashlib
import io
import json
import os
from pathlib import Path
import re
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
INDEX = 'distribution/files.json'
SECRET = re.compile(
    rb'-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|(?:ghp_|github_pat_|sk-)[A-Za-z0-9_-]{20,}'
    rb'|AKIA[A-Z0-9]{16}|https?://[a-z0-9.-]+\.chatgpt\.site\b|/Users/[A-Za-z0-9_.-]+/'
    rb'|^\s*(?:ATTACHMENT_KEY|OWNER_SUBJECT_ID|FAMILY_BOOTSTRAP_OWNER_EMAIL)\s*=\s*[^\s]'
    rb'|https?://[^/\s:]+:[^@\s/]+@[^/\s]+\.(?:org|com|net|cn)\b', re.I | re.M)
TOP = {'app','components','src','lib','tests','worker','scripts','hooks','vendor','db',
       'drizzle','local','docs','distribution','public','examples'}
TYPES = {'.ts','.mts','.tsx','.js','.mjs','.css','.svg','.md','.py','.sh','.license',
         '.html','.json','.sql','.png'}
EXCLUDED = {'work','node_modules','dist','backup','backups','secrets','private','superpowers',
            'archive','outputs','credentials.json','handoff-manifest.json'}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def checked(root, name):
    parts = name.split('/')
    if name != '.gitignore' and (any(not re.fullmatch(r'[A-Za-z0-9_-][A-Za-z0-9_.-]*', p) or
            (p.lower() in EXCLUDED and name != 'app/api/backup/route.ts') or p.endswith('.') for p in parts)
            or (len(parts) > 1 and parts[0] not in TOP)
            or (name != 'LICENSE' and Path(name).suffix.lower() not in TYPES)):
        raise ValueError('Unapproved path: ' + name)
    path = root
    for part in parts:
        path = path / part
        if path.is_symlink():
            raise ValueError('Link in path: ' + name)
    if not path.is_file() or path.stat().st_nlink != 1:
        raise ValueError('Expected regular source file: ' + name)
    data = path.read_bytes()
    if name == 'examples/runtime-config.json':
        keys = ('FAMILY_BOOTSTRAP_OWNER_EMAIL', 'OWNER_SUBJECT_ID', 'ATTACHMENT_KEY')
        # Check each pair before dictionary conversion to reject duplicate keys.
        pairs = json.loads(data, object_pairs_hook=list)
        if pairs != [(key, '') for key in keys]:
            raise ValueError('Expected empty settings in the public example')
    if name.endswith('.png'):
        if name not in ('docs/demo-en.png','docs/demo-zh.png') or not data.startswith(b'\x89PNG\r\n\x1a\n'):
            raise ValueError('Unapproved image: ' + name)
    else:
        data.decode('utf-8')
        if b'\0' in data or SECRET.search(data):
            raise ValueError('Review file contents: ' + name)
    return data


def build(root):
    index = checked(root, INDEX)
    files = json.loads(index)
    if INDEX in files or len({k.lower() for k in files}) != len(files):
        raise ValueError('Ambiguous inventory')
    payload = {INDEX: index}
    for name, expected in files.items():
        data = checked(root, name)
        if sha(data) != expected:
            raise ValueError('Changed since review: ' + name)
        payload[name] = data
    version = json.loads(payload['package.json'])['version']
    if not re.fullmatch(r'(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)',version):
        raise ValueError('Expected a stable release version')
    stem = 'Family-Finance-' + version
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as archive:
        for name, data in sorted(payload.items()):
            info = zipfile.ZipInfo(name, (2026,1,1,0,0,0))
            info.create_system = 3
            info.external_attr = (0o100755 if name.endswith('.sh') else 0o100644) << 16
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    if len(buf.getvalue()) > 128_000_000 or sum(map(len,payload.values())) > 512_000_000:
        raise ValueError('Release exceeds size limits')
    result = {stem+'-source.zip':buf.getvalue(),stem+'-demo.html':payload['docs/demo.html'],
              'files.json':index,'RELEASE.md':payload['CHANGELOG.md']}
    result['SHA256SUMS'] = ''.join(f'{sha(data)}  {name}\n' for name,data in sorted(result.items())).encode()
    return result


if __name__ == '__main__':
    outputs = build(ROOT)
    folder = ROOT / 'candidates'
    if folder.is_symlink():
        raise ValueError('Invalid output directory')
    folder.mkdir(exist_ok=True)
    for name, data in outputs.items():
        with tempfile.NamedTemporaryFile(dir=folder,delete=False) as f:
            f.write(data)
        os.replace(f.name,folder/name)
        print(sha(data),name)
