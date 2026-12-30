"""Run from repo root: python model/train.py training.csv (NumPy and scikit-learn required)."""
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

from sklearn.ensemble import ExtraTreesRegressor
from collections import defaultdict
samples=defaultdict(list)
def xrow(series):
    y=series[:,2]
    base=y[-5:].mean()
    return [*list(y[-3:]/base),y[-3:].mean()/base,y[-5:].std()/base,
        y.mean()/base,np.log1p(base),np.mean(series[:,1])/1000,
        series[-1,1]/max(1,np.mean(series[:,1]))]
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
        if len(data)<12 or data[-1,0]<2015:continue
        samples[name].append((state,data))

# Pool lag examples across all reporting states for the same commodity.
# Only export predictions for the existing regional profiles.
pool=defaultdict(list)
for name in samples:
    for (state,crop),years in groups.items():
        if crop != aliases.get(name,name): continue
        rows=[]
        for year,parts in sorted(years.items()):
            area,prod,rain=np.array(parts).T
            if area.sum()>=100 and 0<prod.sum()/area.sum()<200:
                rows.append([year,np.median(rain),prod.sum()/area.sum()])
        if len(rows)>=6: pool[name].append(np.array(rows))

def forest(name,cutoff):
    X=[];Y=[]
    for series in pool[name]:
        rows=series[series[:,0]<cutoff]
        for j in range(5,len(rows)):
            X.append(xrow(rows[:j]))
            Y.append(rows[j,2]/rows[j-5:j,2].mean())
    if len(Y)<25:return None
    return ExtraTreesRegressor(n_estimators=96,min_samples_leaf=4,random_state=33,n_jobs=1).fit(X,np.clip(Y,.2,2))
def candidates(hist,model):
    y=hist[:,2];base=y[-5:].mean()
    return np.array([base,y[-3:].mean(),np.median(y[-5:]),base*model.predict([xrow(hist)])[0] if model is not None else base])
models={}; selection={}; errors=[]; matched=[]; report={}
for name,items in samples.items():
    val=[]
    for cutoff in range(2013,2017):
        model=forest(name,cutoff)
        for state,data in items:
            hist=data[data[:,0]<cutoff];future=data[data[:,0]==cutoff]
            if len(hist)<7 or len(future)==0:continue
            val.append(abs(candidates(hist,model)-future[0,2]))
    choice=int(np.argmin(np.mean(val,axis=0))) if len(val)>=6 else 0
    selection[name]=choice
    testModel=forest(name,2017)
    final=forest(name,2021)
    for state,data in items:
        hist=data[data[:,0]<2017];test=data[data[:,0]>=2017]
        if len(hist)<9 or len(test)<2 or len(data)<12 or data[-1,0]<2015:continue
        preds=candidates(hist,testModel)
        errors.extend(abs(test[:,2,None]-preds[[0,choice,3]]))
        if testModel is not None:
            trial=abs(test[:,2,None]-preds[[0,3]])
            matched.extend(trial)
            report.setdefault(name,[]).extend(trial)
        ref,predict=fit(data)
        effects=predict(np.full(3,data[-1,0]),ref)
        base=candidates(data,final)[0]
        alternative=candidates(data,final)[3]
        yields=np.maximum(0,base+effects-effects[1])
        models.setdefault(state,{})[name]=dict(rain=ref.round().astype(int).tolist(),
            yields=yields.round(4).tolist(), years=len(data), end=int(data[-1,0]),
            tree=round(float(alternative),4) if final is not None else None,
            spread=np.quantile(data[:,2],[.1,.9]).round(4).tolist())
print(selection,len(errors),np.mean(errors,axis=0))
print('tree estimates',sum(x['tree'] is not None for m in models.values() for x in m.values()))
json.dump(models,open('public/model.json','w'),indent=2,allow_nan=False)

def summarize(rows):
    baseline,forest_error=np.mean(rows,axis=0)
    return dict(n=len(rows),baseline=round(float(baseline),4),trees=round(float(forest_error),4))
scores={'overall':summarize(matched),'byCrop':{k:summarize(v) for k,v in report.items()}}
json.dump(scores,open('model/evaluation.json','w'),indent=2)
print(scores)
