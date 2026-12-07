
import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
      min: 1
    },
    date: {
      type: Date,
      required: true
    },
    place: {
      type: String,
      required: true,
      trim: true
    },
    travelMode: {
      type: String,
      enum: ["Walking", "Bus", "Train", "Car", "Flight", "Bike"],
      required: true
    },
    lodgingCost: {
      type: Number,
      default: 0,
      min: 0
    },
    transportCost: {
      type: Number,
      default: 0,
      min: 0
    },
    foodCost: {
      type: Number,
      default: 0,
      min: 0
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

const tripSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: String,
      required: true,
      trim: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    totalBudget: {
      type: Number,
      required: true,
      min: 0
    },
    stops: {
      type: [stopSchema],
      default: []
    }
  },
  { timestamps: true }
);

// CALCULATE TOTAL SPENT
tripSchema.virtual("totalSpent").get(function () {
  const stops = Array.isArray(this.stops) ? this.stops : [];

  return stops.reduce((sum, stop) => {
    const lodging = Number(stop.lodgingCost) || 0;
    const transport = Number(stop.transportCost) || 0;
    const food = Number(stop.foodCost) || 0;

    return sum + lodging + transport + food;
  }, 0);
});

// CALCULATE REMAINING BUDGET
tripSchema.virtual("remainingBudget").get(function () {
  return (Number(this.totalBudget) || 0) - this.totalSpent;
});

// INCLUDE VIRTUALS IN JSON
tripSchema.set("toJSON", {
  virtuals: true
});

tripSchema.set("toObject", {
  virtuals: true
});

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;
