// Weather flags for scouting only. The forecast starts at midnight, India time.
// Skip partial or invalid days rather than inferring healthy conditions.
export function scout(crop,hourly,now=Date.now()){
    if(!['Potato','Soybean','Rice (Paddy)'].includes(crop))return 'gapData';
    const days=new Map();
    for(const [i,time] of (hourly?.time||[]).entries()){
        const date=time.slice(0,10);
        if(Date.parse(date+'T00:00:00+05:30')<now)continue;
        const row=[hourly.temperature_2m?.[i],hourly.relative_humidity_2m?.[i],hourly.precipitation?.[i]];
        if(!row.every(Number.isFinite))continue;
        if(!days.has(date))days.set(date,new Map());
        days.get(date).set(time,row);
    }
    let complete=false;
    for(const [date,values] of days){
        const next=days.get(new Date(Date.parse(date)+86400000).toISOString().slice(0,10));
        if(values.size!==24||next?.size!==24)continue;
        complete=true;
        const pair=[[...values.values()],[...next.values()]];
        if(crop==='Potato' && pair.every(day=>day.every(([t])=>t>=10)&&day.filter(([,h])=>h>=90).length>=6))return 'potato';
        // Partial weather proxy only. Actual leaf wetness and cultivar are unknown.
        if(crop==='Rice (Paddy)' && pair.some(day=>day.slice(0,6).some(([t,h])=>t<26&&h>=93)
            &&day.some(([, ,rain])=>rain>0)))return 'blast';
        if(crop==='Soybean' && pair.every(day=>day.some(([t])=>t>=32)&&day.reduce((a,r)=>a+r[2],0)<1))return 'mite';
    }
    return complete?'noAlert':'unknown';
}

export function smapURL(layer,lat,lon,scale=1){
    const params=new URLSearchParams({SERVICE:'WMS',VERSION:'1.3.0',REQUEST:'GetMap',LAYERS:layer.name,
        STYLES:'',CRS:'EPSG:4326',BBOX:[lat-2*scale,lon-3*scale,lat+2*scale,lon+3*scale].join(','),WIDTH:600,HEIGHT:400,FORMAT:'image/png'});
    if(layer.date)params.set('TIME',layer.date);
    return 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+params;
}

// Local nearest-neighbor retrieval. Unicode character n-grams work without
// a remote translation API. This retrieval step runs entirely in the browser.
const topics={
    yield:['yield','total_yield','range','tree','delta','harvest prediction production output quantity tonnes'],
    gap:['gap','water','irrigation','rain','need','water irrigation rainfall deficit need'],
    net:['net','price','market','cost','total_revenue','profit money cost net return income market sell'],
    soil:['soil','fertility_title','n_label','p_label','k_label','suitability','soil fit fertilizer nutrients suitability'],
    watch:['watch','potato','mite','blast','humidity','moist','disease pest humidity risk blight moisture mites'],
    weather_title:['weather_title','rainfall','forecast weather temperature rain tomorrow'],
    recommendations_title:['recommendations_title','top_pick','sort','best crop rank recommendation what to grow']
};
function grams(value){
    const set=new Set();
    for(const word of value.toLowerCase().normalize().split(/[^\p{L}\p{M}\p{N}]+/u)){
        if(word.length<2)continue;
        set.add(word);
        for(let i=0;i<word.length-2;i++)set.add(word.slice(i,i+3));
    }
    return set;
}
export function intent(question,t){
    const q=grams(question);
    let match=null,best=.22;
    for(const [name,examples] of Object.entries(topics)){
        for(const example of examples){
            const tokens=grams(t[example]||example);
            const score=[...q].filter(x=>tokens.has(x)).length/Math.sqrt(tokens.size*q.size);
            if(score>best){match=name;best=score;}
        }
    }
    return match;
}
