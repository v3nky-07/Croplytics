// Public external feeds. Only fixed hosts, whitelisted states and commodities.
// Avoid logging request URLs: the market key is in the upstream query.
const profiles = require('./crop-data');
const commodities = {
    'Rice (Paddy)':'Paddy(Dhan)(Common)', 'Gram (Chickpea)':'Bengal Gram(Gram)(Whole)',
    'Jowar (Sorghum)':'Jowar(Sorghum)', 'Bajra (Pearl Millet)':'Bajra(Pearl Millet/Cumbu)',
    'Ragi (Finger Millet)':'Ragi (Finger Millet)', 'Soybean':'Soyabean',
    'Mango (Alphonso)':'Mango','Mango (Kesar)':'Mango','Lentil (Masoor)':'Masur Dal',
    'Pulses (Arhar)':'Arhar (Tur/Red Gram)(Whole)'
};
const wms='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi';
const cache = new Map();
async function cached(key,minutes,load){
    const previous=cache.get(key);
    if(previous && previous.until>Date.now())return previous.value;
    if(cache.size>=128)cache.delete(cache.keys().next().value);
    const value=load();
    cache.set(key,{value,until:Date.now()+minutes*60000});
    try{return await value;}catch(error){cache.delete(key);throw error;}
}
async function request(url,text=false){
    const r=await fetch(url,{signal:AbortSignal.timeout(7500),redirect:'error'});
    if(!r.ok)throw Error('Feed unavailable');
    return text?r.text():r.json();
}
function quotes(rows,state,crop,now=Date.now()){
    const commodity=commodities[crop] || crop;
    return rows.flatMap(record=>{
        const row=Object.fromEntries(Object.entries(record).map(([k,v])=>[k.toLowerCase(),v]));
        if(row.state?.trim().toLowerCase()!==state.toLowerCase() ||
           row.commodity?.trim().toLowerCase()!==commodity.toLowerCase())return [];
        const match=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(row.arrival_date);
        if(!match)return [];
        const [,d,m,y]=match.map(Number);
        const date=new Date(Date.UTC(y,m-1,d));
        const age=(now+19800000-date)/86400000;
        const price=Number(row.modal_price)*10; // ₹/quintal -> ₹/metric tonne
        if(date.getUTCDate()!==d||date.getUTCMonth()!==m-1||age<0||age>=8||
           !Number.isFinite(price)||price<=0||!row.market)return [];
        return [{date:date.toISOString().slice(0,10),market:String(row.market),
            variety:String(row.variety||''),price}];
    }).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12);
}
async function market(state,crop){
    if(!Object.hasOwn(profiles,state)||!profiles[state].some(c=>c.name===crop))return {status:'empty'};
    const key=process.env.DATA_GOV_IN_API_KEY?.trim();
    if(!key)return {status:'setup'};
    return cached('market:'+state+crop,60,async()=>{
        const url=new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
        url.search=new URLSearchParams({'api-key':key,format:'json',limit:200,
            'filters[state]':state,'filters[commodity]':commodities[crop]||crop});
        const data=await request(url);
        if(!Array.isArray(data.records))throw Error('Invalid response');
        const records=quotes(data.records,state,crop);
        return {status:records.length?'ok':'empty',records};
    });
}
// Discover a current SMAP soil moisture layer instead of hard-coding a retired version.
function discover(xml){
    const names=Array.from(xml.matchAll(/<Name>\s*([\w.-]+)\s*<\/Name>/gi),m=>m[1]);
    const choices=names.filter(s=>/SMAP/i.test(s)&&/soil.*moisture/i.test(s)&&
        !/uncertainty|quality|anomaly|flag|freeze|error|percentile/i.test(s));
    const name=choices.find(s=>/L3/i.test(s))||choices.find(s=>/passive/i.test(s))||choices[0];
    if(!name)return null;
    const block=xml.slice(xml.indexOf('<Name>'+name+'</Name>')).split('</Layer>')[0];
    const date=block.match(/<(?:Dimension|Extent)[^>]*default="(\d{4}-\d\d-\d\d)/i)?.[1];
    return {name,date:date||null};
}
async function satellite(){
    return cached('smap',360,async()=>discover(await request(wms+'?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities',true)));
}
async function conditions(lat,lon){
    const coord=lat+','+lon;
    return cached('weather:'+coord,30,async()=>{
        const url=new URL('https://api.open-meteo.com/v1/forecast');
        url.search=new URLSearchParams({latitude:lat,longitude:lon,timezone:'Asia/Kolkata',forecast_days:4,
            current:'soil_moisture_3_to_9cm',hourly:'temperature_2m,relative_humidity_2m,precipitation'});
        const data=await request(url);
        return {current:data.current,hourly:data.hourly};
    });
}
function register(app){
    app.get('/api/market/:state/:crop',async(req,res)=>{
        try{res.json(await market(req.params.state,req.params.crop));}
        catch{res.status(502).json({status:'offline'});}
    });
    app.get('/api/field/:lat/:lon',async(req,res)=>{
        const lat=Number(req.params.lat),lon=Number(req.params.lon);
        if(!(lat>=6&&lat<=38&&lon>=67&&lon<=98))return res.status(400).json({});
        const [weather,map]=await Promise.allSettled([conditions(lat.toFixed(2),lon.toFixed(2)),satellite()]);
        res.json({weather:weather.value||null,map:map.value||null});
    });
}
module.exports={register,discover,quotes,market};

// Key-free city lookup and hourly forecast for connected local runs.
async function outlook(city,state){
    if(!Object.hasOwn(profiles,state)||!city.trim()||city.length>90)throw Error();
    return cached('outlook:'+state+':'+city,30,async()=>{
        const geo=new URL('https://geocoding-api.open-meteo.com/v1/search');
        geo.search=new URLSearchParams({name:city.trim(),countryCode:'IN',count:30,language:'en'});
        const norm=s=>s?.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
        const point=(await request(geo)).results?.find(p=>p.country_code==='IN'&&norm(p.admin1)===norm(state));
        if(!point)throw Error();
        const {latitude:lat,longitude:lon}=point;
        const url=new URL('https://api.open-meteo.com/v1/forecast');
        url.search=new URLSearchParams({latitude:lat,longitude:lon,timezone:'Asia/Kolkata',forecast_days:5,
            timeformat:'unixtime',hourly:'temperature_2m,relative_humidity_2m,precipitation'});
        const {hourly:h}=await request(url);
        const list=h.time.flatMap((dt,i)=>Number.isFinite(h.temperature_2m[i])&&Number.isFinite(h.precipitation[i])?
            [{dt,main:{temp:h.temperature_2m[i],humidity:h.relative_humidity_2m[i]},rain:{'1h':h.precipitation[i]}}]:[]);
        if(!list.length)throw Error();
        return {city:{coord:{lat,lon},name:point.name},source:'Open-Meteo',list};
    });
}
module.exports.outlook=outlook;
