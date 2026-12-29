import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../crop-data.js';
import translations from '../public/locales.js';
import {estimate} from '../public/estimate.js';
const models=JSON.parse(readFileSync('public/model.json'));
const html=readFileSync('public/index.html','utf8');
for(const [lang,t] of Object.entries(translations)){
    for(const [,key] of html.matchAll(/data-translate-key(?:-placeholder)?="(.*?)"/g))assert(t[key],lang+key);
    for(const crop of Object.values(data).flat())assert(t.crops[crop.name]);
    for(const [,state] of html.matchAll(/option value="([A-Z][^"]+)"/g))assert(t.states[state]);
}
for(const [state,crops] of Object.entries(data)){
    for(let scenario=0;scenario<3;scenario++){
        const result=estimate(crops,models[state],{scenario,acres:2,ph:6,n:90,p:70,k:110});
        for(const row of result.recommendations){
            assert(Number.isFinite(row.totalRevenue)&&row.totalYield>=0);
            assert(row.score>=0&&row.score<=100);
        }
    }
}
class Element{
    value=''; style={}; textContent=''; children=[]; events={};
    classList={add(){},remove(){},toggle(){},contains(){return true}};
    append(e){this.children.push(e)}
    replaceChildren(){this.children=[]}
    addEventListener(name,fn){this.events[name]=fn}
    text(){return [this.textContent,...this.children.map(c=>c.text())].join(' ')}
}
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(m=>[m[1],new Element()]));
globalThis.document={getElementById:id=>ids[id],querySelector:s=>ids[s.slice(1)],querySelectorAll:()=>[],
    createElement:()=>new Element(),documentElement:{},addEventListener:(name,fn)=>fn()};
globalThis.localStorage={getItem(){},setItem(){}};
globalThis.window={firebase:{auth:{currentUser:null},onAuthStateChanged:(auth,fn)=>fn(null)}};
let weather=false;
globalThis.fetch=async url=>{
    if(url.includes('weather'))return weather?Response.json({list:[{dt:1700000000,main:{temp:23},rain:{'3h':2}}]}):new Response('',{status:502});
    if(url.includes('model'))return Response.json(models);
    return Response.json(data['Tamil Nadu'],{headers:{'X-Crop-Source':'bundled'}});
};
await import('../public/app.js');
for(const [key,val] of Object.entries({city:'Chennai',state:'Tamil Nadu',acres:'2',soilColor:'red',soilTexture:'gritty',soilDrainage:'slow',scenario:'1'}))ids[key].value=val;
for(weather of [false,true]){
    await ids.predictBtn.events.click();
    assert.equal(ids['recommendations-container'].children.length,5,ids.error.textContent);
    for(const [code,t] of Object.entries(translations)){
        ids.languageSelector.value=code;
        ids.languageSelector.events.change();
        const text=['recommendations-container','weather-card','fertilizer-recs','nutrient-chart-container'].map(k=>ids[k].text()).join(' ');
        assert(text.includes(t.crops.Banana)&&text.includes(weather?t.weather_title:t.offline));
        assert(!text.includes('undefined'));
        if(code!=='en')assert(!/[a-zA-Z]{3}/.test(text),code+text);
    }
}
const first=ids['recommendations-container'].text();
ids.scenario.value='0';
ids.scenario.events.change();
assert.notEqual(first,ids['recommendations-container'].text());
console.log('Passed localization, weather, scenario and crop tests.');
