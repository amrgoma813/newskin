import json,subprocess,os,urllib.parse
OUT='assets/stock2'; os.makedirs(OUT,exist_ok=True)
Q={
 'hero':['kitchen interior marble countertop luxury'],
 'cat-kitchen':['modern kitchen interior cabinets'],
 'cat-living':['living room sofa interior design'],
 'cat-bedroom':['bedroom interior bed design'],
 'cat-furniture':['wooden furniture interior'],
 'cat-wall':['wallpaper wall living room'],
 'cat-appliance':['stainless steel refrigerator kitchen'],
 'studio':['wall decal living room interior'],
 'ba-old':['old kitchen damaged cabinets'],
 'ba-new':['modern kitchen renovation white'],
 'surf-marble':['marble texture slab white'],
 'surf-geo':['geometric pattern gold'],
 'surf-floral':['floral wallpaper pattern'],
 'surf-damask':['damask pattern textile'],
}
man={}
for key,qs in Q.items():
    picks=[]
    for q in qs:
        url=('https://api.openverse.org/v1/images/?q=%s&page_size=20&source=flickr&size=large'
             '&license_type=commercial,modification&license=cc0,pdm,by,by-sa'%urllib.parse.quote(q))
        raw=subprocess.run(['curl','-s','-m','25','-H','User-Agent: newskin-preview/1.0',url],capture_output=True,text=True).stdout
        try: data=json.loads(raw)
        except Exception: continue
        for r in data.get('results',[]):
            w=r.get('width') or 0; h=r.get('height') or 0
            if w<1600 or h<1000: continue
            picks.append(r)
        if len(picks)>=6: break
    man[key]=[]
    for i,r in enumerate(picks[:6]):
        fn=f'{OUT}/{key}-{i}.jpg'
        subprocess.run(['curl','-sL','-m','60','-A','Mozilla/5.0','-o',fn,r['url']])
        if not(os.path.exists(fn) and os.path.getsize(fn)>60000):
            if os.path.exists(fn): os.remove(fn)
            continue
        man[key].append({'file':fn,'w':r['width'],'h':r['height'],'license':r['license'],
                         'creator':r.get('creator'),'source':r.get('foreign_landing_url'),'title':(r.get('title') or '')[:70]})
        print(key,i,r['license'],r['width'],'x',r['height'],(r.get('title') or '')[:50])
json.dump(man,open('assets/stock2/manifest.json','w'),ensure_ascii=False,indent=1)
print('total',sum(len(v) for v in man.values()))
