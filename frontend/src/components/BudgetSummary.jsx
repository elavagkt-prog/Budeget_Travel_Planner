
const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const BudgetSummary = ({ trip, expenses = [] }) => {
  // Calculate spent amount from Expense collection
  const spent = expenses.reduce(
    (sum, expense) =>
      sum + Number(expense.amount || 0),
    0
  );

  const budget = Number(trip?.totalBudget || 0);

  const remaining = budget - spent;

  const percent =
    budget > 0
      ? Math.min((spent / budget) * 100, 100)
      : 0;

  return (
    <section className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">

      <h3 className="font-bold text-slate-800">
        Budget Summary
      </h3>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* Total Budget */}
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">
            Total Budget
          </p>

          <p className="mt-1 text-lg font-bold text-slate-800">
            {money(budget)}
          </p>
        </div>

        {/* Total Expenses */}
        <div className="rounded-xl bg-orange-50 p-3">
          <p className="text-xs text-slate-500">
            Total Expenses
          </p>

          <p className="mt-1 text-lg font-bold text-orange-600">
            {money(spent)}
          </p>
        </div>

        {/* Remaining Budget */}
        <div className="rounded-xl bg-teal-50 p-3">
          <p className="text-xs text-slate-500">
            Remaining Budget
          </p>

          <p
            className={`mt-1 text-lg font-bold ${
              remaining < 0
                ? "text-red-600"
                : "text-teal-700"
            }`}
          >
            {money(remaining)}
          </p>
        </div>

      </div>

      {/* Budget Progress */}
      <div className="mt-5">

        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium text-slate-600">
            Budget Usage
          </span>

          <span className="font-bold text-slate-700">
            {percent.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              spent > budget
                ? "bg-red-500"
                : "bg-teal-600"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="mt-2 text-right text-xs text-slate-500">
          {money(spent)} spent out of {money(budget)}
        </p>

      </div>

      <p className="mt-3 text-xs text-slate-500">
        {expenses.length} expense records
      </p>

    </section>
  );
};

export default BudgetSummary;
