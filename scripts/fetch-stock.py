import json,subprocess,os,urllib.parse,sys
OUT='assets/stock'
os.makedirs(OUT,exist_ok=True)
QUERIES={
 'hero':['luxury kitchen marble backsplash','dark kitchen interior wood'],
 'cat-kitchen':['modern kitchen interior'],
 'cat-living':['living room interior sofa'],
 'cat-bedroom':['bedroom interior design'],
 'cat-furniture':['wooden furniture interior room'],
 'cat-wall':['living room wall wallpaper pattern'],
 'cat-appliance':['kitchen appliances refrigerator'],
 'studio':['living room wall art decal interior'],
 'ba-old':['old kitchen before renovation','abandoned kitchen damaged'],
 'ba-new':['new modern kitchen glossy'],
 'surf-marble':['marble texture slab'],
 'surf-geo':['geometric pattern gold green'],
 'surf-floral':['floral wallpaper pattern'],
 'surf-damask':['damask wallpaper pattern'],
}
man={}
for key,qs in QUERIES.items():
    picks=[]
    for q in qs:
        url=('https://api.openverse.org/v1/images/?q=%s&page_size=20&license=cc0,pdm,by,by-sa&size=large'
             % urllib.parse.quote(q))
        try:
            raw=subprocess.run(['curl','-s','-m','25','-H','User-Agent: newskin-preview/1.0',url],capture_output=True,text=True).stdout
            data=json.loads(raw)
        except Exception as e:
            print('ERR',key,q,e); continue
        for r in data.get('results',[]):
            w=r.get('width') or 0; h=r.get('height') or 0
            if w<1400 or h<900: continue
            picks.append(r)
            if len(picks)>=4: break
        if len(picks)>=4: break
    man[key]=[]
    for i,r in enumerate(picks):
        ext='.jpg'
        fn=f'{OUT}/{key}-{i}{ext}'
        dl=subprocess.run(['curl','-sL','-m','60','-A','Mozilla/5.0','-o',fn,r['url']])
        ok=os.path.exists(fn) and os.path.getsize(fn)>40000
        if not ok:
            if os.path.exists(fn): os.remove(fn)
            continue
        man[key].append({'file':fn,'w':r.get('width'),'h':r.get('height'),'license':r.get('license'),
                         'creator':r.get('creator'),'source':r.get('foreign_landing_url'),'title':r.get('title')})
        print(key,i,r.get('license'),r.get('width'),'x',r.get('height'),(r.get('title') or '')[:60])
json.dump(man,open('assets/stock/manifest.json','w'),ensure_ascii=False,indent=1)
print('downloaded', sum(len(v) for v in man.values()))
