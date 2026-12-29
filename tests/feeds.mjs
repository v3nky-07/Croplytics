import assert from 'node:assert/strict';
import server from '../demo.cjs';
import {scout,intent,smapURL} from '../public/insights.js';
import translations from '../public/locales.js';
import feeds from '../feeds.js';
const now=Date.parse('2026-03-10T00:00:00Z');
const sample={market:'Test',state:'Tamil Nadu',commodity:'Banana',arrival_date:'09/03/2026',modal_price:'1890'};
const rows=feeds.quotes([sample,{...sample,arrival_date:'01/03/2026'},{...sample,state:'Assam'},{...sample,modal_price:'-10'}],'Tamil Nadu','Banana',now);
assert.equal(rows.length,1);
assert.equal(rows[0].price,18900);
assert.deepEqual(feeds.discover('<Layer><Name>SMAP_L3_Soil_Moisture</Name><Dimension default="2026-03-09"/></Layer>'),{name:'SMAP_L3_Soil_Moisture',date:'2026-03-09'});
assert.equal(feeds.discover('<Name>Anything</Name>'),null);
assert.equal(new URL(smapURL({name:'Test'},13,80)).searchParams.get('BBOX'),'11,77,15,83');
const hourly={temperature_2m:Array(48).fill(13),relative_humidity_2m:Array(48).fill(92),precipitation:Array(48).fill(0),
    time:Array.from({length:48},(_,i)=>new Date(now+86400000+i*3600000).toISOString().slice(0,16))};
assert.equal(scout('Potato',hourly,now),'potato');
hourly.temperature_2m.fill(35);
assert.equal(scout('Soybean',hourly,now),'mite');
hourly.precipitation.fill(2);
assert.equal(scout('Soybean',hourly,now),'noAlert');
hourly.temperature_2m.fill(22);hourly.relative_humidity_2m.fill(96);
assert.equal(scout('Rice (Paddy)',hourly,now),'blast');
hourly.time.pop();
assert.equal(scout('Potato',hourly,now),'unknown');
assert.equal(scout('Mango',hourly,now),'gapData');
for(const t of Object.values(translations)){
    assert.equal(intent(t.yield,t),'yield');
    assert.equal(intent(t.price,t),'net');
    assert.equal(intent(t.gap,t),'gap');
}
assert.equal(intent('what is my profit',translations.en),'net');
assert.equal(intent('???',translations.en),null);
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
    const url='http://127.0.0.1:'+server.address().port;
    const html=await (await fetch(url)).text();
    assert(!html.includes('gstatic.com')&&!html.includes('apiKey'));
    for(const file of ['app.js','fields.webp','garden.css','rain.json','model.json','insights.js']){
        assert.equal((await fetch(url+'/'+file)).status,200);
    }
    assert.equal((await fetch(url+'/server.js')).status,404);
    assert.equal((await (await fetch(url+'/api/crops/Tamil%20Nadu')).json()).length,5);
}finally{server.close();}
console.log('Passed local server, market, satellite, field watch and assistant checks.');
const originalFetch=globalThis.fetch;
const oldKey=process.env.DATA_GOV_IN_API_KEY;
try{
    delete process.env.DATA_GOV_IN_API_KEY;
    assert.equal((await feeds.market('Tamil Nadu','Banana')).status,'setup');
    process.env.DATA_GOV_IN_API_KEY='fixture-only';
    globalThis.fetch=async url=>{
        assert.equal(url.hostname,'api.data.gov.in');
        const date=new Date().toISOString().slice(0,10).split('-').reverse().join('/');
        return Response.json({records:[{...sample,arrival_date:date}]});
    };
    const quote=await feeds.market('Tamil Nadu','Banana');
    assert.equal(quote.records[0].price,18900);
    assert(!JSON.stringify(quote).includes('fixture-only'));
    const handlers={};
    feeds.register({get(path,fn){handlers[path]=fn;}});
    globalThis.fetch=async url=>String(url).includes('nasa.gov')?
        new Response('<Layer><Name>SMAP_L3_Soil_Moisture</Name></Layer>'):
        Response.json({current:{soil_moisture_3_to_9cm:.31},hourly});
    let result;
    await handlers['/api/field/:lat/:lon']({params:{lat:'13.1',lon:'80.2'}},{json(r){result=r;}});
    assert.equal(result.map.name,'SMAP_L3_Soil_Moisture');
    assert.equal(result.weather.current.soil_moisture_3_to_9cm,.31);
}finally{
    globalThis.fetch=originalFetch;
    if(oldKey===undefined)delete process.env.DATA_GOV_IN_API_KEY;
    else process.env.DATA_GOV_IN_API_KEY=oldKey;
}
console.log('Passed simulated government and field feed requests.');
