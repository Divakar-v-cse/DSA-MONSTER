import re, urllib.request, os, json
ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
url='https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap'
req=urllib.request.Request(url, headers={'User-Agent':ua})
css=urllib.request.urlopen(req, timeout=30).read().decode()
outdir='apps/web/public/fonts'
os.makedirs(outdir, exist_ok=True)
blocks=re.findall(r'/\*\s*([\w-]+)\s*\*/\s*@font-face\s*\{([^}]+)\}', css)
new_css=[]
count=0
for subset, body in blocks:
    if subset != 'latin':
        continue
    fam=re.search(r"font-family:\s*'([^']+)'", body).group(1)
    weight=re.search(r'font-weight:\s*(\d+)', body).group(1)
    src=re.search(r'url\((https://[^)]+)\)', body).group(1)
    fname=f"{fam.lower().replace(' ','-')}-{weight}.woff2"
    path=os.path.join(outdir, fname)
    if not os.path.exists(path):
        req2=urllib.request.Request(src, headers={'User-Agent':ua})
        open(path,'wb').write(urllib.request.urlopen(req2, timeout=30).read())
    new_css.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url('/fonts/%s') format('woff2');}" % (fam, weight, fname))
    count+=1
open(os.path.join(outdir,'fonts.css'),'w',encoding='utf-8').write('\n'.join(new_css))
print('fonts', count)
