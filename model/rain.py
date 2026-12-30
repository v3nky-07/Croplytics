"""python model/rain.py rain.csv > public/rain.json"""
import csv, json, statistics, sys
from collections import defaultdict

# Subdivision names as spelled by the source. Multi-region averages are unweighted.
regions = {
    'Andhra Pradesh':'COASTAL ANDHRA PRADESH|RAYALSEEMA',
    'Assam':'ASSAM & MEGHALAYA','Bihar':'BIHAR',
    'Gujarat':'GUJARAT REGION|SAURASHTRA & KUTCH',
    'Haryana':'HARYANA DELHI & CHANDIGARH',
    'Karnataka':'COASTAL KARNATAKA|NORTH INTERIOR KARNATAKA|SOUTH INTERIOR KARNATAKA',
    'Kerala':'KERALA','Madhya Pradesh':'WEST MADHYA PRADESH|EAST MADHYA PRADESH',
    'Maharashtra':'MADHYA MAHARASHTRA|VIDARBHA|MATATHWADA|KONKAN & GOA',
    'Odisha':'ORISSA','Punjab':'PUNJAB','Rajasthan':'EAST RAJASTHAN|WEST RAJASTHAN',
    'Tamil Nadu':'TAMIL NADU','Telangana':'TELANGANA',
    'Uttar Pradesh':'EAST UTTAR PRADESH|WEST UTTAR PRADESH',
    'West Bengal':'GANGETIC WEST BENGAL|SUB HIMALAYAN WEST BENGAL & SIKKIM'
}
records=defaultdict(dict)
with open(sys.argv[1]) as file:
    rows=csv.reader(file)
    next(rows)
    for row in rows:
        try:
            months=list(map(float,row[2:14]))
            if len(months)==12 and all(0<=m<10000 for m in months):
                records[row[0]][int(row[1])]=months
        except ValueError:
            continue
out={}
for name,parts in regions.items():
    stations=[records[part] for part in parts.split('|')]
    years=[[statistics.mean(m) for m in zip(*(s[y] for s in stations))]
           for y in range(1986,2016) if all(y in s for s in stations)]
    assert len(years)>=25,name
    monthly=[statistics.mean(m) for m in zip(*years)]
    totals=statistics.quantiles(map(sum,years),n=10,method='inclusive')
    out[name]=dict(weights=[round(m/sum(monthly),6) for m in monthly],
                   annual=[round(totals[i]) for i in [1,4,7]],years=len(years))
print(json.dumps(out,indent=2))
