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
    setAttribute(key,value){this[key]=value}
    reportValidity(){return true}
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
    if(url.includes('rain'))return Response.json(JSON.parse(readFileSync('public/rain.json')));
    if(url.includes('model'))return Response.json(models);
    return Response.json(data['Tamil Nadu'],{headers:{'X-Crop-Source':'bundled'}});
};
await import('../public/app.js');
for(const [key,val] of Object.entries({city:'Chennai',state:'Tamil Nadu',acres:'2',soilColor:'red',soilTexture:'gritty',soilDrainage:'slow',scenario:'1',order:'water',irrigation:'0',plantMonth:'5'}))ids[key].value=val;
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
import {waterBalance,budget,yieldAt} from '../public/plan.js';
const regions=JSON.parse(readFileSync('public/rain.json'));
const tn=regions['Tamil Nadu'];
assert.deepEqual(budget(2,3,20000,10000),{gross:40000,net:10000});
assert.equal(budget(2,3,20000,null).net,null);
assert.equal(budget(2,3,20000,20000).net,-20000);
const plan={scenario:0,month:5,irrigation:0};
assert.equal(waterBalance('Mango',tn,plan),null);
const orchard={...plan,budgets:{Mango:{need:1050,months:12}}};
assert(waterBalance('Mango',tn,orchard).share>waterBalance('Mango',tn,{...orchard,scenario:2}).share);
for(const [state,crops] of Object.entries(data)){
    assert(regions[state]);
    for(const crop of crops){
        for(let month=0;month<12;month++){
            const evaluate=(scenario,irrigation)=>waterBalance(crop.name,regions[state],{month,scenario,irrigation});
            const dry=evaluate(0,0),wet=evaluate(2,0),wetIrrigated=evaluate(2,50);
            if(!dry)continue;
            assert(dry.share>=wet.share && wet.share>=wetIrrigated.share);
            assert(wet.share>=0 && dry.share<=1);
        }
        const model=models[state]?.[crop.name];
        if(model)assert.equal(yieldAt(model,model.rain[1]),model.yields[1]);
    }
}
const rice=(month,scenario)=>waterBalance('Rice (Paddy)',tn,{month,scenario,irrigation:0}).shortfall.map(Math.round);
assert.notDeepEqual(rice(0,0),rice(5,0));
console.log('Tamil Nadu rice, June',rice(5,0),rice(5,2));
const base={...plan,acres:2,ph:6,n:80,p:60,k:110,order:'net',budgets:{Mango:{price:10000,cost:50000}}};
const list=estimate(data['Tamil Nadu'],models['Tamil Nadu'],base,tn).recommendations;
assert.equal(list[0].crop.name,'Mango');
assert(list[0].net<0);
assert.equal(list[1].net,null);
ids.irrigation.value='50';
ids.irrigation.events.change();
assert(ids.comparison.text().includes('50'));
console.log('Passed water, budget, ranking and control tests.');
const cards=ids['recommendations-container'];
const firstCard=cards.children[0];
const form=firstCard.children.flatMap(e=>e.children).find(e=>e.events.submit);
assert(form);
form.children[0].children[0].value='26000';
form.children[1].children[0].value='10000';
form.events.submit({preventDefault(){}});
ids.order.value='net';
ids.order.events.change();
assert(cards.children[0].text().includes(translations[ids.languageSelector.value].net));
ids.languageSelector.value='te';
ids.languageSelector.events.change();
assert(cards.children[0].text().includes(translations.te.net));
assert(!cards.text().includes('undefined'));
console.log('Budget edits preserved across ranking and language changes');
const grids=()=>cards.children.flatMap(card=>card.children.filter(e=>e.className==='grid scenarios'));
assert(grids().length>0);
for(const [code,t] of Object.entries(translations)){
    ids.languageSelector.value=code;
    ids.languageSelector.events.change();
    assert(cards.text().includes(t.custom+' · '+t.price));
    for(const i of [2,1,0]){
        grids()[0].children[i].events.click();
        assert.equal(ids.scenario.value,String(i));
        for(const grid of grids()){
            assert.equal(grid.children.filter(e=>e['aria-pressed']==='true').length,1);
            assert.equal(grid.children[i]['aria-pressed'],'true');
            assert(grid.children[i].text().includes('₹'));
        }
    }
}
console.log('Rainfall cards update the shared scenario in all languages.');
assert.equal(ids.metrics.children.length,4);
assert.equal(ids.bars.children.length,cards.children.length);
assert.equal(ids.ticker.children.length,cards.children.length+1);
ids.question.value=translations.te.yield;
ids.askForm.events.submit({preventDefault(){}});
assert(ids.thread.text().includes(translations.te.yield));
ids.clearChat.events.click();
assert.equal(ids.thread.children.length,0);
ids.theme.events.click();
assert.equal(ids.theme['aria-pressed'],'true');
console.log('Passed dashboard, local chat and theme checks.');
assert(html.includes('<title>Farmetrics</title>'));
assert(html.includes('FARMETRICS &nbsp; / &nbsp; 03'));
for(const [code,t] of Object.entries(translations)){
    ids.languageSelector.value=code;
    ids.languageSelector.events.change();
    assert.equal(document.title,'Farmetrics · '+t.main_title);
    assert(t.footer_text.includes('Farmetrics'),code);
}
console.log('Farmetrics titles and footers verified in all 11 languages.');
