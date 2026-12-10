
import { z } from "zod";

const isValidDate = (value) => {
  if (typeof value !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const tripSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Trip title must contain at least 3 characters")
      .max(80, "Trip title cannot exceed 80 characters"),

    destination: z
      .string()
      .trim()
      .min(2, "Please enter a destination")
      .max(120, "Destination cannot exceed 120 characters"),

    startDate: z
      .string()
      .min(1, "Start date is required")
      .refine(
        isValidDate,
        "Please enter a valid start date"
      ),

    endDate: z
      .string()
      .min(1, "End date is required")
      .refine(
        isValidDate,
        "Please enter a valid end date"
      ),

    totalBudget: z
      .string()
      .trim()
      .min(1, "Total budget is required")
      .regex(
        /^\d+(\.\d{1,2})?$/,
        "Enter a valid amount with maximum 2 decimal places"
      )
      .refine(
        (value) => Number(value) > 0,
        "Budget must be greater than zero"
      ),
  })
  .superRefine((data, context) => {
    if (
      isValidDate(data.startDate) &&
      isValidDate(data.endDate) &&
      data.endDate < data.startDate
    ) {
      context.addIssue({
        code: "custom",
        message: "End date must be on or after the start date",
        path: ["endDate"],
      });
    }
  });

export default tripSchema;
