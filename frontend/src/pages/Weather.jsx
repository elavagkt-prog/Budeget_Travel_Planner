import { CloudSun, Sun, CloudRain, Umbrella, Shirt, Droplets } from "lucide-react";

const tips = [
    { season: "Summer travel", icon: Sun, advice: "Carry water, sunscreen, sunglasses and light cotton clothing. Plan outdoor sightseeing for early morning or late afternoon." },
    { season: "Rainy season", icon: CloudRain, advice: "Carry an umbrella or raincoat, waterproof footwear and a protective cover for your bags. Check local road conditions before travelling." },
    { season: "Cool weather", icon: CloudSun, advice: "Pack a light jacket or warm layers, especially for hill stations and early-morning travel." }
];

const Weather = () => (
    <main className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Travel smart</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-800">Basic weather guide</h1>
        <p className="mt-2 max-w-2xl text-slate-500">Simple preparation tips for different weather conditions. This page is an informational guide, not a live forecast.</p>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
            {tips.map(({ season, icon: Icon, advice }) => <article key={season} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Icon size={25}/></div><h2 className="mt-4 text-lg font-bold">{season}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{advice}</p></article>)}
        </div>
        <section className="mt-7 rounded-2xl bg-amber-50 p-6"><div className="flex items-center gap-2 font-bold text-amber-900"><Umbrella size={20}/> Before you leave</div><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-900"><li>Check a trusted local weather forecast close to your travel date.</li><li>Pack clothing suitable for your destination and season.</li><li>Keep drinking water and basic rain protection with you.</li></ul></section>
    </main>
);

export default Weather;
