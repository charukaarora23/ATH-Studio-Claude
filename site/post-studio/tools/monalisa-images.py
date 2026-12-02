# Fetches the Mona Lisa story pictures from Wikimedia Commons (public domain only, asserts the licence). Run from anywhere: python3 tools/monalisa-images.py ; then python3 tools/pd.py index
import json,urllib.request,urllib.parse,io,time,os,sys
from PIL import Image
UA={'User-Agent':'ath-post-studio/1.0 (public-domain image research; python-urllib)'}
OUT='/home/user/ATH-Studio-Claude/site/post-studio/art/pd/monalisa'; os.makedirs(OUT,exist_ok=True)
items=[
 ('empty-wall-1911','File:Mona Lisa stolen-1911.jpg',{'title':"The empty wall in the Salon Carré after the theft",'artist':'Unknown photographer','date':'1911','museum':'Published in The Century Magazine, Feb. 1914 (via Wikimedia Commons)'}),
 ('beroud-mona-lisa-au-louvre-1911','File:Louis Beroud - Mona Lisa au Louvre 1911.jpg',{'title':'Mona Lisa au Louvre','artist':'Louis Béroud','date':'1911','museum':'Wikimedia Commons'}),
 ('apollinaire-1914','File:Guillaume Apollinaire 1914.jpg',{'title':'Guillaume Apollinaire','artist':'Unknown photographer (Biofix photo booth)','date':'1914','museum':'Wikimedia Commons'}),
 ('picasso-1908','File:Portrait de Picasso, 1908.jpg',{'title':'Pablo Picasso','artist':'Unknown photographer','date':'1908','museum':'RMN-Grand Palais (via Wikimedia Commons)'}),
 #('picasso-studio-1908','File:Pablo Picasso in his Montmartre studio, 1908.jpg',{'title':'Pablo Picasso in his Montmartre studio','artist':'Gelett Burgess','date':'1908','museum':'Wikimedia Commons'}),
 ('peruggia-1909','File:Vincenzo peruggia.jpg',{'title':'Police photograph of Vincenzo Peruggia','artist':'Paris police (unknown photographer)','date':'1909','museum':'Wikimedia Commons'}),
 ('uffizi-1913','File:Monalisa uffizi 1913.jpg',{'title':'The Mona Lisa at the Uffizi, with director Giovanni Poggi (right)','artist':'Unknown photographer','date':'December 1913','museum':'Wikimedia Commons'}),
 ('mona-lisa','File:Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg',{'title':'Mona Lisa','artist':'Leonardo da Vinci','date':'c. 1503–19','museum':'Musée du Louvre (reproduction: C2RMF, via Wikimedia Commons)'}),
 ('petit-parisien-1913-12-13','File:Mona Lisa Found, La Joconde est Retrouvée, Le Petit Parisien, Numéro 13559, 13 December 1913.jpg',{'title':'“La Joconde est retrouvée”, Le Petit Parisien, front page','artist':'Le Petit Parisien','date':'13 December 1913','museum':'Gallica, BnF (via Wikimedia Commons)'}),
]
def api(t):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','titles':t,'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':1920,'format':'json'})
    for i in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception: time.sleep(30*(i+1))
def raw(u):
    for i in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read()
        except Exception as e: print('retry',e); time.sleep(30*(i+1))
for name,t,meta in items:
    if os.path.exists(f'{OUT}/{name}.jpg'): continue
    p=list(api(t)['query']['pages'].values())[0]; ii=p['imageinfo'][0]; m=ii['extmetadata']
    lic=m.get('LicenseShortName',{}).get('value','')
    assert 'public domain' in lic.lower() or 'pd' in lic.lower() or 'cc0' in lic.lower(), lic
    src=ii['thumburl'] if ii['width']>1920 else ii['url']
    b=raw(src); im=Image.open(io.BytesIO(b)).convert('RGB')
    w,h=im.size
    if max(w,h)>2000: r=2000/max(w,h); im=im.resize((round(w*r),round(h*r)),Image.LANCZOS)
    im.save(f'{OUT}/{name}.jpg','JPEG',quality=88,optimize=True)
    meta={**meta,'link':ii['descriptionurl'],'license':'Public domain','w':im.size[0],'h':im.size[1],'commons_licence':lic}
    json.dump(meta,open(f'{OUT}/{name}.json','w'),ensure_ascii=False,indent=1)
    print("saved",name,im.size,flush=True); time.sleep(20)
