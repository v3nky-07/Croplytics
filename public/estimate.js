// Soil fit is a transparent comparison, not a probability or a yield multiplier.
export function estimate(crops, models, inputs) {
    const hectares = inputs.acres * 0.404686;
    const recommendations = crops.map(crop => {
        let fit = 0;
        for (const [field, weight] of Object.entries({ph:30,n:25,p:25,k:20})) {
            const [lo, hi] = crop['optimal_' + field];
            const distance = Math.max(0,lo-inputs[field],inputs[field]-hi);
            fit += weight * Math.max(0,1-distance/(field==='ph' ? 1.5 : Math.max(1,lo)));
        }
        const model = models?.[crop.name];
        const perHa = model?.yields[inputs.scenario] ?? crop.avg_yield_t_ha;
        return {
            crop, score:Math.round(fit), totalYield:perHa*hectares,
            totalRevenue:Math.round(perHa*hectares*crop.price_inr_t),
            model:model || null
        };
    });
    recommendations.sort((a,b)=>b.score-a.score || b.totalRevenue-a.totalRevenue);
    return {recommendations};
}
