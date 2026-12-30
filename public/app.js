import {tools} from './dashboard.js';
import {intent,scout,smapURL} from './insights.js';
import translations from './locales.js';
import {estimate} from './estimate.js';
        const soilProfiles = { "black_sticky_slow": { name: "Black Cotton Soil", ph: 7.8, n: 80, p: 40, k: 150 }, "red_sticky_slow": { name: "Red Clay Soil", ph: 6.0, n: 90, p: 45, k: 120 }, "brown_smooth_medium": { name: "Alluvial Loam Soil", ph: 7.0, n: 120, p: 60, k: 100 }, "sandy_gritty_fast": { name: "Sandy Desert Soil", ph: 7.2, n: 60, p: 30, k: 80 }, "default": { name: "Generic Loam Soil", ph: 6.8, n: 110, p: 55, k: 90 } };
        // --- GLOBAL APP STATE ---
        let currentAnalysisData = {};
        let isSimpleMode = true;
        let isLoginMode = true; 
        // --- MAIN APP INITIALIZATION ---
        document.addEventListener('DOMContentLoaded', () => {
            const dom = {
                languageSelector: document.getElementById('languageSelector'),
                predictBtn: document.getElementById('predictBtn'),
                resultsDiv: document.getElementById('results'),
                loader: document.getElementById('loader'),
                errorDiv: document.getElementById('error'),
                recommendationsContainer: document.getElementById('recommendations-container'),
                fertilizerRecsDiv: document.getElementById('fertilizer-recs'),
                showMoreContainer: document.getElementById('show-more-container'),
                authModal: document.getElementById('authModal'),
                closeModalBtn: document.getElementById('closeModalBtn'),
                loginBtn: document.getElementById('loginBtn'),
                signupBtn: document.getElementById('signupBtn'),
                logoutBtn: document.getElementById('logoutBtn'),
                userStatus: document.getElementById('userStatus'),
                authModalTitle: document.getElementById('authModalTitle'),
                authSubmitBtn: document.getElementById('authSubmitBtn'),
                authToggleText: document.getElementById('authToggleText'),
                authToggleLink: document.getElementById('authToggleLink'),
                emailInput: document.getElementById('emailInput'),
                passwordInput: document.getElementById('passwordInput'),
                authError: document.getElementById('authError'),
                simpleModeBtn: document.getElementById('simpleModeBtn'),
                advancedModeBtn: document.getElementById('advancedModeBtn'),
                simpleInputs: document.getElementById('simpleInputs'),
                advancedInputs: document.getElementById('advancedInputs'),
                saveResultsBtn: document.getElementById('saveResultsBtn'),
                savedResultsSection: document.getElementById('savedResultsSection'),
                savedResultsContainer: document.getElementById('savedResultsContainer'),
                weatherCard: document.getElementById('weather-card')
            };

            const { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } = window.firebase;
            
            // --- ALL HELPER FUNCTIONS ---
            const estimateSoilProperties = () => { const color = document.getElementById('soilColor').value; const texture = document.getElementById('soilTexture').value; const drainage = document.getElementById('soilDrainage').value; if (!color || !texture || !drainage) return null; const key = `${color}_${texture}_${drainage}`; return soilProfiles[key] || soilProfiles['default']; };
            const setInputMode = (mode) => { isSimpleMode = (mode === 'simple'); dom.simpleInputs.classList.toggle('hidden', !isSimpleMode); dom.advancedInputs.classList.toggle('hidden', isSimpleMode); dom.simpleModeBtn.classList.toggle('active', isSimpleMode); dom.advancedModeBtn.classList.toggle('active', !isSimpleMode); };
            const showError = (message) => { dom.errorDiv.textContent = message; dom.errorDiv.classList.remove('hidden'); };
            const hideError = () => { dom.errorDiv.classList.add('hidden'); };
            const openAuthModal = (loginMode) => { const lang = dom.languageSelector.value || 'en'; isLoginMode = loginMode; dom.authModalTitle.textContent = translations[lang][isLoginMode ? 'login' : 'sign_up']; dom.authSubmitBtn.textContent = translations[lang][isLoginMode ? 'login' : 'sign_up']; dom.authToggleText.textContent = translations[lang][isLoginMode ? 'no_account' : 'have_account']; dom.authToggleLink.textContent = translations[lang][isLoginMode ? 'sign_up' : 'login']; dom.authError.classList.add('hidden'); dom.authModal.classList.remove('hidden'); };
            const closeAuthModal = () => { dom.authModal.classList.add('hidden'); };
    const scenario=document.querySelector('#scenario');
    const modelReady=fetch('/model.json').then(r=>r.json()).catch(()=>({}));
    let historyRows=[],forecast=null,errorKey='';
    const lang=()=>dom.languageSelector.value;
    const tr=()=>translations[lang()];
    const fmt=(n,d=2)=>Number(n).toLocaleString(lang()+'-IN',{maximumFractionDigits:d});
    const label=name=>Object.hasOwn(tr().crops,name)?tr().crops[name]:tr().recommendations_title;
    function put(parent,tag,text='',cls=''){
        const el=document.createElement(tag);
        el.className=cls;
        el.textContent=text;
        parent.append(el);
        return el;
    }
    function fail(key){errorKey=key;showError(tr()[key]);}
    function saveLabel(){
        dom.saveResultsBtn.textContent=auth.currentUser?tr().save_button:tr().loginSave;
    }
    function setLanguage(code){
        const t=translations[code];
        document.documentElement.lang=code;extras.localize();
        byId('focusCrop').setAttribute?.('aria-label',t.recommendations_title);
        byId('question').setAttribute?.('aria-label',t.ask); calendar();
        document.title='Croplytics · '+t.main_title;
        localStorage.setItem('croplytics-lang',code);
        document.querySelectorAll('[data-translate-key]').forEach(el=>el.textContent=t[el.dataset.translateKey]);
        document.querySelectorAll('[data-translate-key-placeholder]').forEach(el=>el.placeholder=t[el.dataset.translateKeyPlaceholder]);
        document.querySelectorAll('#state option,#state_adv option').forEach(el=>{
            if(el.value)el.textContent=t.states[el.value];
        });
        document.querySelectorAll('input[type=number]').forEach(el=>el.placeholder='');
        if(auth.currentUser)dom.userStatus.textContent=t.logged_in_as+' '+auth.currentUser.email;
        if(!dom.authModal.classList.contains('hidden'))openAuthModal(isLoginMode);
        if(errorKey && !dom.errorDiv.classList.contains('hidden'))fail(errorKey);
        saveLabel();
        renderHistory();
        if(currentAnalysisData.analysis)render();
    }
    function renderHistory(){
        const t=tr();
        dom.savedResultsContainer.replaceChildren();
        dom.savedResultsSection.classList.toggle('hidden',!historyRows.length);
        for(const row of historyRows){
            const data=row.data;
            const crop=data?.analysis?.recommendations?.[0]?.crop;
            if(!crop)continue;
            const card=put(dom.savedResultsContainer,'div','','bg-white p-4 rounded-lg border');
            const date=new Date(data.timestamp);
            const first=data.analysis.recommendations[0];
            if(Number.isFinite(first.totalYield))put(card,'p',t.yield+' · '+fmt(first.totalYield)+' '+t.ton);
            if(Number.isFinite(first.totalRevenue))put(card,'p',t.total_revenue+' · ₹'+fmt(first.totalRevenue,0));
            put(card,'b',isNaN(date)?t.results_title:date.toLocaleString(lang()+'-IN'));
            put(card,'p',[t.top_pick,label(crop.name),t.states[data.inputs?.state]].filter(Boolean).join(' · '));
        }
    }
    async function fetchSavedResults(){
        const user=auth.currentUser;
        if(!user)return;
        try{
            const r=await fetch('/api/user/results',{headers:{Authorization:'Bearer '+await user.getIdToken()}});
            if(!r.ok)throw Error();
            const rows=await r.json();
            if(auth.currentUser?.uid===user.uid){historyRows=rows;renderHistory();}
        }catch{if(auth.currentUser===user)fail('failed');}
    }
    function weather(){
        const box=dom.weatherCard,t=tr();
        box.replaceChildren();
        if(currentAnalysisData.bundled)put(box,'small',t.sample+' · '+t.main_subtitle,'text-amber-800');
        if(!forecast?.list?.length){put(box,'p',t.offline);return;}
        put(box,'h4',t.weather_title,'font-bold mt-4');
        put(box,'small',[forecast.city?.name,forecast.source].filter(Boolean).join(' · '));
        const humidity=forecast.list.map(v=>v.main.humidity).filter(Number.isFinite);
        if(humidity.length)put(box,'p',t.humidity+' · '+fmt(Math.min(...humidity))+'–'+fmt(Math.max(...humidity))+'%');
        const days=new Map();
        for(const entry of forecast.list){
            const date=new Date(entry.dt*1000).toLocaleDateString(lang()+'-IN',{timeZone:'Asia/Kolkata',month:'short',day:'numeric'});
            const day=days.get(date)||{temps:[],rain:0};
            day.temps.push(entry.main.temp);
            day.rain+=entry.rain?.['3h']??entry.rain?.['1h']??0;
            days.set(date,day);
        }
        for(const [date,day] of [...days].slice(0,5)){
            put(box,'p',date+' · '+fmt(Math.min(...day.temps),0)+'°–'+fmt(Math.max(...day.temps),0)+'° · '+t.rainfall+' '+fmt(day.rain,1)+' '+t.mm);
        }
        const chart=put(box,'div','','rainchart');
        const peak=Math.max(1,...[...days.values()].map(d=>d.rain));
        for(const [date,day] of [...days].slice(0,5)){
            const col=put(chart,'div');
            put(col,'i').style.height=(2+42*day.rain/peak)+'px';
            put(col,'small',date);
        }
        if(currentAnalysisData.inputs.drainage==='slow' && [...days.values()].some(d=>d.rain>0))
            put(box,'p',t.drain,'text-amber-800');
        put(box,'p',t.check,'text-green-800');
    }
    function soil(crop,inputs){
        const t=tr(),box=document.getElementById('nutrient-chart-container'),fert=dom.fertilizerRecsDiv;
        box.replaceChildren();fert.replaceChildren();
        put(box,'p',label(crop.name)+' · '+t.suitability,'my-3 font-semibold');
        const options=t.fert.split(' / ');
        put(fert,'h4',t.fertilizer_recs_title,'font-bold');
        let count=0;
        ['n','p','k'].forEach((key,i)=>{
            const [lo,hi]=crop['optimal_'+key],value=inputs[key],scale=Math.max(hi,value,1);
            const nutrient=t[key+'_label'];
            put(box,'b',nutrient);
            for(const [title,amount,color] of [[t.soil,value,'#16845b'],[t.target,(lo+hi)/2,'#d59a45']]){
                put(box,'div',title+' · '+(title===t.target?fmt(lo)+'–'+fmt(hi):fmt(value)));
                const bar=put(box,'div','','meter');
                bar.style.width=(100*amount/scale)+'%';bar.style.background=color;
            }
            if(value<lo){count++;put(fert,'p',nutrient+' · '+options[i],'mt-2');}
        });
        if(!count)put(fert,'p','—');
        put(fert,'p',t.note,'mt-3 text-sm text-amber-800');
    }
    const byId=id=>document.getElementById(id);
    const extras=tools(byId,put,lang,tr);
    const field=byId('field');
    let observation=null,requestId=0,focused='',lastTopic=null;
    function alerts(rec){
        const t=tr(),key=scout(rec.crop.name,observation?.weather?.hourly);
        return ['potato','mite','blast'].includes(key)?t[key]+' · '+t.alert:t[key];
    }
    function renderField(){
        const t=tr(),coord=forecast?.city?.coord;
        field.replaceChildren();
        put(field,'h3',t.watch);
        if(!observation){put(field,'p',coord?'…':t.offline);return;}
        const current=observation.weather?.current,moisture=current?.soil_moisture_3_to_9cm;
        put(field,'small',t.moist+' · '+t.modelled+' · Open-Meteo');
        put(field,'strong',Number.isFinite(moisture)?fmt(100*moisture,1)+'% · 3–9 cm':t.unknown);
        if(current?.time)put(field,'small',current.time.replace('T',' '));
        for(const rec of currentAnalysisData.analysis.recommendations){
            if(['Potato','Soybean','Rice (Paddy)'].includes(rec.crop.name))put(field,'p',label(rec.crop.name)+' · '+alerts(rec));
        }
        const source=put(field,'a','Open-Meteo ↗');
        source.href='https://open-meteo.com/';source.target='_blank';source.rel='noopener';
        const layer=observation.map;
        if(!layer || !coord){put(field,'p',t.sat+' · '+t.unknown);return;}
        const {lat,lon}=coord;
        const details=put(field,'details');
        put(details,'summary',t.sat+' · NASA SMAP');
        const controls=put(details,'div','','map-controls');
        const img=put(details,'img');
        img.alt=t.sat; img.loading='lazy';img.referrerPolicy='no-referrer';
        const caption=put(details,'small');
        let x=lon,y=lat,scale=1;
        function draw(){
            img.hidden=false;
            img.src=smapURL(layer,y,x,scale);
            caption.textContent=[layer.name,layer.date,fmt(y)+'°, '+fmt(x)+'°',fmt(1/scale)+'×'].filter(Boolean).join(' · ');
        }
        img.onerror=()=>{img.hidden=true;caption.textContent=t.unknown;};
        for(const [symbol,action] of [
            ['−',()=>scale=Math.min(2,scale*2)],['+',()=>scale=Math.max(.25,scale/2)],
            ['←',()=>x-=scale],['↑',()=>y+=scale],['↓',()=>y-=scale],['→',()=>x+=scale],
            ['⌂',()=>{x=lon;y=lat;scale=1;}]]){
            put(controls,'button',symbol).addEventListener('click',()=>{
                action();x=Math.min(98,Math.max(67,x));y=Math.min(38,Math.max(6,y));draw();
            });
        }
        draw();
        const link=put(details,'a','NASA Worldview ↗');
        const params=new URLSearchParams({v:[lon-3,lat-2,lon+3,lat+2].join(','),l:layer.name});
        if(layer.date)params.set('t',layer.date);
        link.href='https://worldview.earthdata.nasa.gov/?'+params;link.target='_blank';link.rel='noopener';
    }
    async function readField(){
        const coord=forecast?.city?.coord,id=++requestId;
        if(!coord)return;
        try{
            const r=await fetch('/api/field/'+coord.lat+'/'+coord.lon,{signal:AbortSignal.timeout(10500)});
            if(!r.ok)throw Error();
            const info=await r.json();
            if(id!==requestId)return;
            observation=info;
        }catch{if(id!==requestId)return;observation={};}
        renderField();answer();
    }
    function answer(){
        const t=tr(),data=currentAnalysisData;
        if(!data.analysis)return;
        const list=data.analysis.recommendations;
        const r=list.find(c=>c.crop.name===focused)||list[0];
        const phrases={
            yield:t.yield+' · '+fmt(r.totalYield)+' '+t.ton+' · '+(r.model?t.model:t.fixed),
            gap:r.water?t.gap+' · '+r.water.shortfall.map(x=>fmt(x,0)).join('–')+' '+t.mm+' · '+t.rainInfo:t.unknown,
            net:t.total_revenue+' ₹'+fmt(r.totalRevenue,0)+' · '+t.net+' '+(r.net==null?t.rainInfo:'₹'+fmt(r.net,0))+' · '+t.price+' ₹'+fmt(r.price),
            soil:t.suitability+' '+fmt(r.score)+'% · '+t.ph_label+' '+fmt(data.inputs.ph)+' / '+t.target+' '+r.crop.optimal_ph.map(n=>fmt(n)).join('–')+' · '+t.note,
            watch:alerts(r)+' · '+t.moist+' · '+(Number.isFinite(observation?.weather?.current?.soil_moisture_3_to_9cm)?fmt(100*observation.weather.current.soil_moisture_3_to_9cm,1)+'% · '+t.modelled:t.unknown),
            weather_title:dom.weatherCard.innerText||t.offline,
            recommendations_title:t.sort+' · '+({net:t.net,water:t.water,soil:t.suitability})[data.inputs.order]+' · '+list.slice(0,3).map(c=>label(c.crop.name)).join(' → ')
        };
        byId('reply').textContent=lastTopic?(lastTopic==='recommendations_title'?'':label(r.crop.name)+' · ')+phrases[lastTopic]:t.help;
    }
    function renderAssistant(){
        const t=tr(),crops=currentAnalysisData.analysis.recommendations;
        const choice=byId('focusCrop');choice.replaceChildren();
        for(const r of crops)put(choice,'option',label(r.crop.name)).value=r.crop.name;
        if(!crops.some(r=>r.crop.name===focused))focused=crops[0].crop.name;
        choice.value=focused;
        const chips=byId('topics');chips.replaceChildren();
        for(const key of ['yield','gap','net','soil','watch','weather_title','recommendations_title']){
            put(chips,'button',t[key]).addEventListener('click',()=>{lastTopic=key;answer();});
        }
        answer();
    }
    byId('focusCrop').addEventListener('change',e=>{focused=e.target.value;answer();});
    byId('askForm').addEventListener('submit',e=>{
        e.preventDefault();
        const q=byId('question').value.trim();
        const item=currentAnalysisData.analysis.recommendations.find(r=>q.toLowerCase().includes(label(r.crop.name).toLowerCase()));
        if(item){focused=item.crop.name;byId('focusCrop').value=focused;}
        lastTopic=intent(q,tr());
        answer();
        const rec=currentAnalysisData.analysis.recommendations.find(r=>r.crop.name===focused);
        extras.ask(auth.currentUser,q,rec,byId('reply').textContent);
        byId('question').value='';
    });
    function marketPanel(panel,rec,price){
        const t=tr(),box=put(panel,'div','','quotes');
        const button=put(box,'button',t.market+' ↗');
        button.type='button';
        button.addEventListener('click',async()=>{
            button.disabled=true;
            const state=currentAnalysisData.inputs.state;
            try{
                const r=await fetch('/api/market/'+encodeURIComponent(state)+'/'+encodeURIComponent(rec.crop.name),{signal:AbortSignal.timeout(9000)});
                if(!r.ok)throw Error();
                const data=await r.json();
                if(data.status!=='ok'){put(box,'p',data.status==='setup'?t.manual:t.noPrices);return;}
                for(const row of data.records){
                    const option=put(box,'button',[row.market,row.variety,row.date,'₹'+fmt(row.price)+' / '+t.ton,t.use].filter(Boolean).join(' · '));
                    option.type='button';
                    option.addEventListener('click',()=>{
                        price.value=row.price;
                        price.focus();
                        price.dataset.quote=JSON.stringify(row);
                    });
                }
                put(box,'small','AGMARKNET · data.gov.in · '+t.apply);
            }catch{button.disabled=false;put(box,'p',t.failed);}
        });
    }

    function overview(rows,inputs){
        const t=tr(),metrics=byId('metrics'),bars=byId('bars'),ticker=byId('ticker');
        metrics.replaceChildren();bars.replaceChildren();ticker.replaceChildren();
        const lead=rows[0];
        for(const [title,value,detail] of [
            [t.farm,inputs.city,t.states[inputs.state]],
            [t.recommendations_title,label(lead.crop.name),t.suitability+' · '+fmt(lead.score)+'%'],
            [t.yield,fmt(lead.totalYield)+' '+t.ton,lead.model?t.model:t.fixed],
            [t.total_revenue,'₹'+fmt(lead.totalRevenue,0),inputs.budgets[lead.crop.name]?t.custom:t.sample]
        ]){
            const tile=put(metrics,'div');
            put(tile,'small',title);put(tile,'strong',value);put(tile,'small',detail);
        }
        for(const [i,r] of rows.entries()){
            const row=put(bars,'a');row.href='#crop-'+i;
            put(row,'b',label(r.crop.name));
            const track=put(row,'span');
            put(track,'i').style.width=r.score+'%';
            put(row,'b',fmt(r.score)+'%');
            const quote=inputs.budgets[r.crop.name]?.quote;
            const button=put(ticker,'button');
            put(button,'span',label(r.crop.name)+' ↗');
            put(button,'b','₹'+fmt(r.price));
            put(button,'small',quote?quote.market+' · '+quote.date:inputs.budgets[r.crop.name]?t.custom:t.sample);
            button.addEventListener('click',()=>{
                const panel=byId('budget-'+i);
                panel.open=true;panel.scrollIntoView({block:'center'});
                const load=panel.querySelector('.quotes button');
                load.focus();if(!load.disabled)load.click();
            });
        }
        put(ticker,'small',t.price+' · AGMARKNET');
    }
    function render(){
        const {analysis,inputs}=currentAnalysisData,t=tr(),box=dom.recommendationsContainer;
        const area=inputs.acres*.404686;
        const mode=['dry','normal','wet'][inputs.scenario];
        const summary=document.getElementById('comparison');
        const annual=climate?fmt(climate.annual[inputs.scenario])+' '+t.mm:'';
        const start=new Date(2024,inputs.month,1).toLocaleString(lang()+'-IN',{month:'long'});
        summary.textContent=[t.modeled,t[mode],annual,start,t.irrigation+' '+fmt(inputs.irrigation)+' '+t.mm,
            t.sort+' · '+({water:t.water,soil:t.suitability,net:t.net})[inputs.order]].filter(Boolean).join(' · ');
        box.replaceChildren();
        overview(analysis.recommendations,inputs);
        analysis.recommendations.forEach((rec,index)=>{
            const {crop,model}=rec;
            const card=put(box,'article','','crop');card.id='crop-'+index;
            put(card,'small',((inputs.order==='water'&&!rec.water)||(inputs.order==='net'&&rec.net===null)?(inputs.order==='net'?t.cost:t.need)+' · '+t.unknown:index?t.rank+' '+fmt(index+1):t.top_pick)+' · '+t.suitability+' '+fmt(rec.score)+'%');
            put(card,'h4',label(crop.name));
            put(card,'strong',t.yield+' · '+fmt(rec.totalYield)+' '+t.ton);
            put(card,'div',t.total_revenue+' · ₹'+fmt(rec.totalRevenue,0));
            if(model){
                if(Number.isFinite(model.tree))put(card,'div',t.tree+' · '+fmt(model.tree*area)+' '+t.ton,'ai');
                put(card,'small',t.model+' · '+t.states[inputs.state]+' · '+fmt(model.end,0).replace(/[,،]/g,''));
                put(card,'small',t.range+' · '+model.spread.map(x=>fmt(x*area)).join('–')+' '+t.ton);
                const grid=put(card,'div','','grid scenarios');
                grid.setAttribute('role','group');
                grid.setAttribute('aria-label',label(crop.name)+' · '+t.modeled+' · '+t.total_revenue);
                ['dry','normal','wet'].forEach((key,i)=>{
                    const cell=put(grid,'button','','rain-choice');
                    cell.type='button';
                    cell.id='scenario-'+index+'-'+i;
                    cell.setAttribute('aria-pressed',String(i===inputs.scenario));
                    put(cell,'b',t[key]);
                    put(cell,'span',fmt(rec.annual[i])+' '+t.mm);
                    put(cell,'span',fmt(rec.yields[i])+' '+t.ton);
                    put(cell,'b','₹'+fmt(Math.round(rec.yields[i]*rec.price),0));
                    cell.addEventListener('click',()=>{
                        if(i===inputs.scenario || !irrigation.reportValidity())return;
                        scenario.value=String(i);
                        refresh();
                        // A change in rainfall can reorder crops. Follow the same crop.
                        const next=currentAnalysisData.analysis.recommendations.findIndex(r=>r.crop.name===crop.name);
                        byId('scenario-'+next+'-'+i)?.focus();
                    });
                });
            } else put(card,'small',t.fixed,'text-amber-800');
            planCard(card,rec,inputs,index);
            const details=put(card,'details');
            put(details,'summary',t.show_more);
            for(const key of ['ph','n','p','k'])put(details,'div',t[key+'_label']+' · '+crop['optimal_'+key].map(x=>fmt(x)).join('–'));
        });
        soil(analysis.recommendations[0].crop,inputs);
        weather();renderField();renderAssistant();
        dom.resultsDiv.classList.remove('hidden');
    }
    const month=document.getElementById('plantMonth');
    const irrigation=document.getElementById('irrigation');
    const order=document.getElementById('order');
    const rainReady=fetch('/rain.json').then(r=>r.json()).catch(()=>({}));
    let climate=null;
    const plansByState=new Map();
    function calendar(){
        const selected=month.value || String(new Date().getMonth());
        month.replaceChildren();
        for(let i=0;i<12;i++){
            const name=new Date(2024,i,1).toLocaleString(lang()+'-IN',{month:'long'});
            put(month,'option',name).value=String(i);
        }
        month.value=selected;
        document.getElementById('irrigationUnit').textContent=tr().mm;
    }
    function settings(){
        return {month:Number(month.value),irrigation:Number(irrigation.value),
            order:order.value,scenario:Number(scenario.value)};
    }
    function refresh(){
        if(!currentAnalysisData.analysis)return;
        if(!irrigation.reportValidity())return;
        const {inputs,analysis}=currentAnalysisData;
        Object.assign(inputs,settings());
        const models=Object.fromEntries(analysis.recommendations.map(r=>[r.crop.name,r.model]));
        currentAnalysisData.analysis=estimate(analysis.recommendations.map(r=>r.crop),models,inputs,climate);
        currentAnalysisData.timestamp=new Date().toISOString();
        render();
    }
    for(const control of [scenario,month,irrigation,order])control.addEventListener('change',refresh);

    function planCard(card,rec,inputs,index){
        const t=tr(),w=rec.water;
        if(rec.yields){
            const change=rec.totalYield-rec.yields[1];
            const difference=rec.totalRevenue-Math.round(rec.yields[1]*rec.price);
            const sign=difference<0?'−':difference>0?'+':'';
            put(card,'p',t.delta+' · '+(change>0?'+':'')+fmt(change,3)+' '+t.ton+
                ' · '+t.total_revenue+' '+sign+'₹'+fmt(Math.abs(difference),0),'rain-delta');
        }
        if(w){
            const line=put(card,'section','','balance');
            put(line,'small',t.need+' · '+[...new Set([w.low,w.high])].map(v=>fmt(v)).join('–')+' '+t.mm);
            put(line,'b',t.gap+' · '+[...new Set(w.shortfall.map(v=>fmt(v,0)))].join('–')+' '+t.mm);
            put(line,'div',t.period+' · '+fmt(w.months)+' '+t.months+' · '+t.gap+' ≈ '+fmt(w.share*100,1)+'%');
            const gauge=put(line,'div','','track');
            put(gauge,'div','','fill').style.width=(w.share*100)+'%';
        }else put(card,'small',t.gap+' · '+t.unknown);
        if(rec.net!==null)put(card,'p',t.net+' · ₹'+fmt(rec.net,0),rec.net<0?'negative':'positive');
        const panel=put(card,'details');panel.id='budget-'+index;
        put(panel,'summary',t.custom+' · '+t.price+' · ₹'+fmt(rec.price));
        const form=put(panel,'form','','budget');
        function field(title,value,unit='₹'){
            const group=put(form,'label',title+' ('+unit+')');
            const input=put(group,'input');
            input.type='number'; input.step='0.01'; input.min='0'; input.max='1000000000';
            input.value=value??'';
            return input;
        }
        const price=field(t.price,rec.price),cost=field(t.cost,rec.cost);
        price.required=true;
        marketPanel(panel,rec,price);
        const previous=inputs.budgets[rec.crop.name]?.quote;
        if(previous){
            price.dataset.quote=JSON.stringify(previous);
            put(card,'small','AGMARKNET · '+previous.market+' · '+previous.date);
        }
        price.addEventListener('input',()=>{delete price.dataset.quote;});
        const old=inputs.budgets[rec.crop.name];
        const need=field(t.need+' · '+t.optional,old?.need,t.mm);
        const months=field(t.period+' · '+t.optional,old?.months,t.months);
        need.min='1';need.max='10000';
        months.min='1';months.max='12';months.step='1';
        const paired=()=>{need.required=months.value!=='';months.required=need.value!=='';};
        need.addEventListener('input',paired);
        months.addEventListener('input',paired);
        paired();
        put(form,'button',t.apply).type='submit';
        form.addEventListener('submit',e=>{
            e.preventDefault();
            inputs.budgets[rec.crop.name]={quote:price.dataset?.quote?JSON.parse(price.dataset.quote):null,price:Number(price.value),cost:cost.value===''?null:Number(cost.value),
                need:need.value===''?null:Number(need.value),months:months.value===''?null:Number(months.value)};
            refresh();
        });
    }
    byId('sample').addEventListener('click',()=>{
        setInputMode('simple');
        const example={city:'Chennai',state:'Tamil Nadu',acres:'2',soilColor:'red',soilTexture:'gritty',
            soilDrainage:'slow',scenario:'1',plantMonth:'5',irrigation:'0',order:'water'};
        for(const [key,value] of Object.entries(example))byId(key).value=value;
        dom.predictBtn.click();
    });
            // --- INITIALIZATION & EVENT LISTENERS ---
            const savedLang = Object.keys(translations).find(l=>l===(localStorage.getItem('croplytics-lang') ?? localStorage.getItem('farmetrics-lang') ?? localStorage.getItem('grainwala-lang'))) || 'en';
            dom.languageSelector.value = savedLang;
            setLanguage(savedLang);
            setInputMode('simple');

            dom.languageSelector.addEventListener('change', () => setLanguage(dom.languageSelector.value));
            dom.simpleModeBtn.addEventListener('click', () => setInputMode('simple'));
            dom.advancedModeBtn.addEventListener('click', () => setInputMode('advanced'));
            dom.loginBtn.addEventListener('click', () => openAuthModal(true));
            dom.signupBtn.addEventListener('click', () => openAuthModal(false));
            dom.closeModalBtn.addEventListener('click', closeAuthModal);
            dom.authToggleLink.addEventListener('click', (e) => { e.preventDefault(); openAuthModal(!isLoginMode); });
            dom.logoutBtn.addEventListener('click', () => signOut(auth));
            dom.authSubmitBtn.addEventListener('click', async () => { const email = dom.emailInput.value; const password = dom.passwordInput.value; dom.authError.classList.add('hidden'); try { if (isLoginMode) { await signInWithEmailAndPassword(auth, email, password); } else { await createUserWithEmailAndPassword(auth, email, password); } closeAuthModal(); } catch (error) { dom.authError.textContent = tr().authfail; dom.authError.classList.remove('hidden'); } });
            onAuthStateChanged(auth, user => { extras.access(user); const lang = dom.languageSelector.value || 'en'; if (user) { dom.userStatus.textContent = `${translations[lang].logged_in_as} ${user.email}`; dom.userStatus.classList.remove('hidden'); dom.loginBtn.classList.add('hidden'); dom.signupBtn.classList.add('hidden'); dom.logoutBtn.classList.remove('hidden'); saveLabel(); fetchSavedResults(); } else { plansByState.clear();dom.userStatus.classList.add('hidden'); dom.loginBtn.classList.remove('hidden'); dom.signupBtn.classList.remove('hidden'); dom.logoutBtn.classList.add('hidden'); historyRows=[]; saveLabel(); dom.savedResultsSection.classList.add('hidden'); } });
            dom.predictBtn.addEventListener('click', async () => { 
                let state, ph, n, p, k, acres, city; 
                const lang = dom.languageSelector.value || 'en';
                
                if (isSimpleMode) { 
                    const profile = estimateSoilProperties(); 
                    if (!profile) { fail("error_all_questions"); return; } 
                    state = document.getElementById('state').value; 
                    acres = parseFloat(document.getElementById('acres').value); 
                    city = document.getElementById('city').value; 
                    ({ ph, n, p, k } = profile); 
                } else { 
                    state = document.getElementById('state_adv').value; 
                    acres = parseFloat(document.getElementById('acres_adv').value); 
                    city = document.getElementById('city_adv').value; 
                    ph = parseFloat(document.getElementById('ph_adv').value); 
                    n = parseFloat(document.getElementById('nitrogen_adv').value); 
                    p = parseFloat(document.getElementById('phosphorus_adv').value); 
                    k = parseFloat(document.getElementById('potassium_adv').value); 
                } 
                if(!irrigation.reportValidity())return;
                if (!city.trim() || ph<0 || ph>14 || Math.min(n,p,k)<0 || !state || isNaN(acres) || acres <= 0 || isNaN(ph) || isNaN(n) || isNaN(p) || isNaN(k)) { 
                    fail("error_all_fields"); 
                    return; 
                } 
                hideError(); dom.predictBtn.disabled=true; scenario.disabled=true; currentAnalysisData={}; requestId++; observation=null;
                dom.resultsDiv.classList.add('hidden'); 
                dom.loader.style.display = 'flex'; 
                try { 
                    const [cropResponse, weatherData] = await Promise.all([ 
                        fetch(`/api/crops/${encodeURIComponent(state)}`), 
                        fetch(`/api/weather/${encodeURIComponent(city.trim())}?state=${encodeURIComponent(state)}`, {signal: AbortSignal.timeout(20500)})
                            .then(response => response.ok ? response.json() : null)
                            .catch(() => null) 
                    ]); 
                    if (!cropResponse.ok) throw new Error('Could not fetch crop data.'); 
                    const stateCrops = await cropResponse.json(); 
                    if(!stateCrops.length){fail('empty');return;}
                    const [models,regions]=await Promise.all([modelReady,rainReady]);
                    climate=regions[state]||null;
                    const inputs={state,ph,n,p,k,acres,city,...settings(),budgets:plansByState.get(state) || {},drainage:isSimpleMode?document.getElementById("soilDrainage").value:null};
                    plansByState.set(state,inputs.budgets);
                    const analysis=estimate(stateCrops,models[state],inputs,climate);
                    currentAnalysisData={analysis,inputs,timestamp:new Date().toISOString(),bundled:cropResponse.headers.get('X-Crop-Source')==='bundled'};
                    forecast=weatherData;extras.reset();
                    observation=null; lastTopic=null;focused='';
                    byId('question').value='';
                    render();readField();
                    dom.resultsDiv.scrollIntoView?.({behavior:'smooth',block:'start'});
                }catch{fail('failed');}
                finally{dom.loader.style.display='none';dom.predictBtn.disabled=false; scenario.disabled=false;}
            });
            dom.saveResultsBtn.addEventListener('click',async()=>{
                const user=auth.currentUser;
                if(!user){openAuthModal(true);return;}
                dom.saveResultsBtn.disabled=true;
                try{
                    const response=await fetch('/api/user/results',{
                        method:'POST',
                        headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},
                        body:JSON.stringify(currentAnalysisData)
                    });
                    if(!response.ok)throw Error();
                    alert(tr().saved);
                    await fetchSavedResults();
                }catch{alert(tr().failed);}
                finally{dom.saveResultsBtn.disabled=false;}
            });
        });
