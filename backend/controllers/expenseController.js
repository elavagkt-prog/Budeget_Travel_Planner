
import Expense from "../models/Expense.js";

// CREATE EXPENSE
export const createExpense = async (req, res, next) => {
  try {
    const { title, category, amount, date, notes, trip } = req.body;

    if (!title || !category || amount === undefined || !trip) {
      return res.status(400).json({
        success: false,
        message: "Title, category, amount and trip are required"
      });
    }

    const expense = await Expense.create({
      title,
      category,
      amount,
      date: date || Date.now(),
      notes,
      trip
    });

    res.status(201).json({
      success: true,
      message: "Expense created successfully",
      expense
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL EXPENSES

export const getExpenses = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.trip) {
      filter.trip = req.query.trip;
    }

    const expenses = await Expense.find(filter)
      .populate({
        path: "trip",
        select: "title destination totalBudget"
      })
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses
    });

  } catch (error) {
    console.error("GET EXPENSES ERROR:", error);
    next(error);
  }
};


// GET EXPENSE BY ID
export const getExpenseById = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate("trip", "title destination totalBudget");

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      expense
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE EXPENSE
export const updateExpense = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "category",
      "amount",
      "date",
      "notes",
      "trip"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense
    });
  } catch (error) {
    next(error);
  }
};

// DELETE EXPENSE
export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
