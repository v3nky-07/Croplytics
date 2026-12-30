import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import advisor from '../advisor.cjs';
import feeds from '../feeds.js';
import {smapURL} from '../public/insights.js';
const forecasts=Object.values(JSON.parse(readFileSync('public/model.json'))).flatMap(Object.values);
assert.equal(forecasts.filter(r=>Number.isFinite(r.tree)).length,42);
assert.equal(new URL(smapURL({name:'SMAP'},13,80,.5)).searchParams.get('BBOX'),'12,78.5,14,81.5');
const res={set(){},sendStatus(n){this.status=n},json(data){this.status=200;this.data=data}};
const req={user:{uid:'farmer'},body:{lang:'te',question:'?',context:'sample'}};
process.env.AI_ALLOWED_UIDS='other';
process.env.GEMINI_API_KEY='fixture';
process.env.GEMINI_MODEL='gemini-fixture';
await advisor.advise(req,res);
assert.equal(res.status,403);
process.env.AI_ALLOWED_UIDS='farmer';
req.body.photo='wrong';
await advisor.advise(req,res);
assert.equal(res.status,400);
req.body.photo='/9j/AAAA';
global.fetch=async (url,options)=>{
    assert(!url.includes('key='));
    assert.equal(JSON.parse(options.body).contents[0].parts[1].inline_data.data,req.body.photo);
    return Response.json({candidates:[{content:{parts:[{text:'example'}]}}]});
};
await advisor.advise(req,res);
assert.equal(res.data.answer,'example');
for(let i=0;i<4;i++)await advisor.advise(req,res);
assert.equal(res.status,429);
global.fetch=async url=>url.hostname.startsWith('geocoding')?
    Response.json({results:[{name:'Chennai',latitude:13,longitude:80,country_code:'IN',admin1:'Tamil Nadu'}]}):
    Response.json({hourly:{time:[1],temperature_2m:[27],relative_humidity_2m:[80],precipitation:[1.2]}});
const forecast=await feeds.outlook('Chennai','Tamil Nadu');
assert.equal(forecast.list[0].rain['1h'],1.2);
await assert.rejects(feeds.outlook('Chennai','Bihar'));
console.log('Passed model coverage, map scale, mocked forecast, AI access, image and rate checks.');
