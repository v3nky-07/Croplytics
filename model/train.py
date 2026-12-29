"""Run from repo root: python model/train.py training.csv (NumPy required)."""
import csv, json, sys, subprocess
from collections import defaultdict
import numpy as np

aliases = dict(zip("Rice (Paddy)|Bajra (Pearl Millet)|Gram (Chickpea)|Lentil (Masoor)|Castor|Soybean|Jowar (Sorghum)|Ragi (Finger Millet)|Chilli|Pepper|Pulses (Arhar)|Cashew|Mustard".split('|'),
                   "Rice|Bajra|Gram|Masoor|Castor seed|Soyabean|Jowar|Ragi|Dry chillies|Black pepper|Arhar/Tur|Cashewnut|Rapeseed &Mustard".split('|')))
profiles = json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./crop-data'))"]))
# Exclude crops with ambiguous production units, variety or fresh/dried basis.
exclude={'Cotton','Coconut','Jute','Chilli','Turmeric','Mustard'}
groups=defaultdict(lambda:defaultdict(list))
with open(sys.argv[1], encoding='utf-8-sig') as f:
    for row in csv.DictReader(f):
        key=(row['State'].strip(),row['Crop'].strip())
        a,p,r=map(float,(row['Area'],row['Production'],row['Annual_Rainfall']))
        if a>0 and p>=0 and r>0:
            groups[key][int(row['Crop_Year'])].append((a,p,r))

def fit(rows):
    year,rain,y=rows.T
    end=year.max()
    ref=np.quantile(rain,[.2,.5,.8])
    scale=max(rain.std(),1.)
    def features(t,r):
        z=(r-ref[1])/scale
        return np.array([np.ones_like(z),(t-end)/10,z,z*z]).T
    X=features(year,rain)
    coef=np.linalg.solve(X.T@X+np.diag([0,2,5,12]),X.T@y)
    def predict(t,r):
        return np.clip(features(t,r)@coef,0,y.max())
    return ref,predict

models={}
errors=[]
scenario_errors=[]
for state,crops in profiles.items():
    for item in crops:
        name=item['name']
        if name in exclude: continue
        records=groups[state,aliases.get(name,name)]
        rows=[]
        for year,parts in sorted(records.items()):
            area,prod,rain=np.array(parts).T
            if area.sum()>=100 and 0<prod.sum()/area.sum()<200:
                rows.append([year,np.median(rain),prod.sum()/area.sum()])
        data=np.array(rows)
        if len(data)<12 or data[-1,0]<2015: continue
        history=data[data[:,0]<2017]
        test=data[data[:,0]>=2017]
        if len(history)<9 or len(test)<2: continue
        ref,predict=fit(history)
        # No future rainfall supplied. Compare typical rainfall to past means.
        actual=test[:,2]
        estimates=[predict(history[-1,0],ref[1]),history[:,2].mean(),history[-5:,2].mean()]
        errors.extend(np.abs(actual[:,None]-np.array(estimates)))
        # Conditional check with realized rainfall, unavailable at planting.
        q=predict(np.full(3,history[-1,0]),ref)
        levels=np.maximum(0,estimates[2]+q-q[1])
        nearest=np.argmin(abs(test[:,1,None]-ref),axis=1)
        scenario_errors.extend(abs(actual-levels[nearest]))
        ref,predict=fit(data)
        effects=predict(np.full(3,data[-1,0]),ref)
        yields=np.maximum(0,data[-5:,2].mean()+effects-effects[1])
        models.setdefault(state,{})[name]=dict(rain=ref.round().astype(int).tolist(),
            yields=yields.round(4).tolist(), years=len(rows), end=int(data[-1,0]),
            spread=np.quantile(data[:,2],[.1,.9]).round(4).tolist())
json.dump(models,open('public/model.json','w'),indent=2,allow_nan=False)
print(len(models),sum(map(len,models.values())),len(errors),np.mean(errors,axis=0))
print('Conditional MAE with observed rainfall',np.mean(scenario_errors))
