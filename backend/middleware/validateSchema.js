const validateSchema = (req, res, next) => {
    const { title, destination, startDate, endDate, totalBudget, stops } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const budget = Number(totalBudget);

    if (
        typeof title !== "string" || !title.trim() ||
        typeof destination !== "string" || !destination.trim() ||
        !startDate || !endDate || !Number.isFinite(budget) || budget < 0 ||
        Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) ||
        end < start
    ) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid title, destination, dates and non-negative budget. End date must not be before start date."
        });
    }

    if (stops !== undefined && !Array.isArray(stops)) {
        return res.status(400).json({ success: false, message: "Stops must be an array" });
    }

    req.body.totalBudget = budget;
    next();
};

export default validateSchema;
