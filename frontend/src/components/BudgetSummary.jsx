const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const BudgetSummary = ({ trip }) => {
    const spent = (trip.stops || []).reduce((sum, stop) =>
        sum + Number(stop.lodgingCost || 0) + Number(stop.transportCost || 0) + Number(stop.foodCost || 0), 0);
    const budget = Number(trip.totalBudget || 0);
    const remaining = budget - spent;
    const percent = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

    return (
        <section className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-800">Budget summary</h3>
            <div className="mt-4 grid grid-cols-3 gap-3">
                <div><p className="text-xs text-slate-500">Total budget</p><p className="mt-1 font-bold">{money(budget)}</p></div>
                <div><p className="text-xs text-slate-500">Spent</p><p className="mt-1 font-bold text-orange-600">{money(spent)}</p></div>
                <div><p className="text-xs text-slate-500">Remaining</p><p className={`mt-1 font-bold ${remaining < 0 ? "text-red-600" : "text-teal-700"}`}>{money(remaining)}</p></div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${spent > budget ? "bg-red-500" : "bg-teal-600"}`} style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-right text-xs text-slate-500">{Math.round(percent)}% of budget used</p>
        </section>
    );
};

export default BudgetSummary;
