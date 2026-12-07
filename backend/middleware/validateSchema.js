
const allowedFields = [
  "title",
  "destination",
  "startDate",
  "endDate",
  "totalBudget",
  "stops"
];

const validateSchema = (req, res, next) => {
  const sanitizedData = {};

  // Allow only approved fields
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      sanitizedData[field] = req.body[field];
    }
  });

  // CREATE validation
  if (req.method === "POST") {
    const { title, destination, startDate, endDate, totalBudget } =
      sanitizedData;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof destination !== "string" || !destination.trim() ||
      !startDate ||
      !endDate ||
      totalBudget === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, destination, start date, end date and budget are required"
      });
    }
  }

  // Validate title and destination when provided
  if (
    sanitizedData.title !== undefined &&
    (typeof sanitizedData.title !== "string" || !sanitizedData.title.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid trip title"
    });
  }

  if (
    sanitizedData.destination !== undefined &&
    (typeof sanitizedData.destination !== "string" ||
      !sanitizedData.destination.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid destination"
    });
  }

  // Validate budget
  if (sanitizedData.totalBudget !== undefined) {
    const budget = Number(sanitizedData.totalBudget);

    if (!Number.isFinite(budget) || budget < 0) {
      return res.status(400).json({
        success: false,
        message: "Budget must be a valid non-negative number"
      });
    }

    sanitizedData.totalBudget = budget;
  }

  // Validate dates
  for (const field of ["startDate", "endDate"]) {
    if (
      sanitizedData[field] !== undefined &&
      Number.isNaN(new Date(sanitizedData[field]).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: `Enter a valid ${field}`
      });
    }
  }

  const startDate = sanitizedData.startDate;
  const endDate = sanitizedData.endDate;

  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    return res.status(400).json({
      success: false,
      message: "End date must not be before start date"
    });
  }

  // Validate stops
  if (
    sanitizedData.stops !== undefined &&
    !Array.isArray(sanitizedData.stops)
  ) {
    return res.status(400).json({
      success: false,
      message: "Stops must be an array"
    });
  }

  // Replace original body with sanitized data
  req.body = sanitizedData;

  next();
};

export default validateSchema;
