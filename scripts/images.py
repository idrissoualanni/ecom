"""Télécharge les photos Pexels du catalogue et les recadre (800x1000 et 420x525)."""
import json,subprocess,io,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=os.path.join(root,'public','img')
js="import('./scripts/catalogue.mjs').then(m=>console.log(JSON.stringify([m.CATALOGUE,m.SCENES])))"
items,scenes=json.loads(subprocess.run(['node','-e',js],cwd=root,capture_output=True,text=True,encoding='utf8',check=True).stdout)
def get(i,w):
    r=urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w={w}',headers={'User-Agent':'Mozilla/5.0'})
    return Image.open(io.BytesIO(urllib.request.urlopen(r,timeout=30).read())).convert('RGB')
def crop(im,W,H,fx,fy):
    w,h=im.size; s=min(w/W,h/H); cw,ch=W*s,H*s
    x=min(max(fx*w-cw/2,0),w-cw); y=min(max(fy*h-ch/2,0),h-ch)
    return im.resize((W,H),Image.LANCZOS,box=(x,y,x+cw,y+ch))
def one(p):
    im=get(p[0],1500 if p[1] in('coupelles-lagune','bols-craie','gobelets-sable','mugs-relief','tasses-bicolores','coussin-losange','coussins-moutarde','foutas-rayees','suspension-claire') else 900)
    big=crop(im,800,1000,p[9],p[10]); big.save(f'{out}/{p[1]}.jpg',quality=78,optimize=True,progressive=True)
    big.resize((420,525),Image.LANCZOS).save(f'{out}/{p[1]}-s.jpg',quality=76,optimize=True,progressive=True)
with ThreadPoolExecutor(6) as ex: list(ex.map(one,items))
crop(get(scenes['hero'],1700),1400,1200,.45,.72).save(f'{out}/scene-hero.jpg',quality=80,optimize=True,progressive=True)
crop(get(scenes['salon'],1700),1600,1000,.55,.5).save(f'{out}/scene-salon.jpg',quality=78,optimize=True,progressive=True)
print(len(items),'produits')
