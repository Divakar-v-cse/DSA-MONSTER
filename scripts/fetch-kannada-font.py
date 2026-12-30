import re, urllib.request, os
ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
url='https://fonts.googleapis.com/css2?family=Noto+Sans+Kannada:wght@400;600;700&display=swap'
req=urllib.request.Request(url, headers={'User-Agent':ua})
css=urllib.request.urlopen(req, timeout=30).read().decode()
outdir='apps/web/public/fonts'
blocks=re.findall(r'/\*\s*([\w-]+)\s*\*/\s*@font-face\s*\{([^}]+)\}', css)
lines=open(os.path.join(outdir,'fonts.css'),encoding='utf-8').read().splitlines()
added=0
for subset, body in blocks:
    if subset != 'kannada':
        continue
    fam=re.search(r"font-family:\s*'([^']+)'", body).group(1)
    weight=re.search(r'font-weight:\s*(\d+)', body).group(1)
    src=re.search(r'url\((https://[^)]+)\)', body).group(1)
    fname=f"noto-sans-kannada-{weight}.woff2"
    p=os.path.join(outdir,fname)
    if not os.path.exists(p):
        open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(src, headers={'User-Agent':ua}), timeout=30).read())
    lines.append("@font-face{font-family:'Noto Sans Kannada';font-style:normal;font-weight:%s;font-display:swap;src:url('/fonts/%s') format('woff2');}" % (weight, fname))
    added+=1
open(os.path.join(outdir,'fonts.css'),'w',encoding='utf-8').write('\n'.join(lines))
print('kannada fonts', added)
