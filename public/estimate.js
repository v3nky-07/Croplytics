// Soil fit is a transparent comparison, not a probability or a yield multiplier.
import {waterBalance,yieldAt,budget} from './plan.js';
export function estimate(crops, models, inputs, climate=null) {
    const hectares = inputs.acres * 0.404686;
    const recommendations = crops.map(crop => {
        let fit = 0;
        for (const [field, weight] of Object.entries({ph:30,n:25,p:25,k:20})) {
            const [lo, hi] = crop['optimal_' + field];
            const distance = Math.max(0,lo-inputs[field],inputs[field]-hi);
            fit += weight * Math.max(0,1-distance/(field==='ph' ? 1.5 : Math.max(1,lo)));
        }
        const model = models?.[crop.name];
        const annual=climate?.annual || model?.rain || null;
        const yields=model ? annual.map(mm=>yieldAt(model,mm)*hectares) : null;
        const totalYield=yields?.[inputs.scenario] ?? crop.avg_yield_t_ha*hectares;
        const water=waterBalance(crop.name,climate,inputs);
        const price=inputs.budgets?.[crop.name]?.price ?? crop.price_inr_t;
        const cost=inputs.budgets?.[crop.name]?.cost ?? null;
        const {gross,net}=budget(totalYield,inputs.acres,price,cost);
        return {
            crop, score:Math.round(fit), totalYield, annual, yields, water, price, cost, net,
            totalRevenue:Math.round(gross),
            model:model || null
        };
    });
    recommendations.sort((a,b)=>{
        if(inputs.order==='water'){
            const delta=(a.water?.share ?? 2)-(b.water?.share ?? 2);
            if(delta)return delta;
        }
        if(inputs.order==='net'){
            if((a.net==null)!==(b.net==null))return a.net==null?1:-1;
            if(a.net!==b.net)return b.net-a.net;
        }
        return b.score-a.score || b.totalRevenue-a.totalRevenue;
    });
    return {recommendations};
}
