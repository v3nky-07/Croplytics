// FAO Irrigation Water Management, Training Manual 3, chapters 3 and 4.
// Indicative seasonal evapotranspiration (mm) and approximate duration (months).
const profiles = {
    'Rice (Paddy)': [450,700,4], Banana:[1200,2200,11], Sugarcane:[1500,2500,11],
    Wheat:[450,650,5], Groundnut:[500,700,4], Cotton:[700,1300,6],
    Maize:[500,800,5], Potato:[500,700,4], Soybean:[450,700,5],
    'Jowar (Sorghum)':[450,650,4], 'Bajra (Pearl Millet)':[450,650,4],
    'Ragi (Finger Millet)':[450,650,4]
};

export function waterBalance(name, climate, {scenario, month, irrigation, budgets}) {
    const custom=budgets?.[name];
    const override=custom?.need>0 && Number.isInteger(custom.months) && custom.months>=1 && custom.months<=12;
    if (!climate || (!override && !Object.hasOwn(profiles,name))) return null;
    const [low,high,months]=override ? [custom.need,custom.need,custom.months] : profiles[name];
    const rain=climate.annual[scenario];
    const usable=Array.from({length:months},(_,i)=>{
        const p=rain*climate.weights[(month+i)%12];
        return Math.max(0,p<75 ? 0.6*p-10 : 0.8*p-25);
    });
    const gap=need=>usable.reduce((total,mm)=>total+Math.max(0,need/months-mm-irrigation),0);
    return {low,high,months,shortfall:[gap(low),gap(high)],
        share:gap((low+high)/2)/((low+high)/2),effective:usable.reduce((a,b)=>a+b,0)};
}

// Interpolate only inside the historical model's three rainfall knots.
export function yieldAt(model, rain) {
    const [a,b,c]=model.rain;
    const [x,y,z]=model.yields;
    if(rain===b)return y;
    if(rain<=a)return x;
    if(rain>=c)return z;
    return rain<b ? x+(y-x)*(rain-a)/(b-a) : y+(z-y)*(rain-b)/(c-b);
}

export function budget(tonnes, acres, price, cost) {
    const gross=tonnes*price;
    return {gross, net:cost==null ? null : gross-acres*cost};
}
