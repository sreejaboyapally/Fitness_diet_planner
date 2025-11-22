const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true }, // in grams
    carbs: { type: Number, required: true }, // in grams
    fat: { type: Number, required: true }, // in grams
});

const dietPlanSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    items: [foodItemSchema],
    totalCalories: {
        type: Number,
        default: 0,
    },
    totalProtein: {
        type: Number,
        default: 0,
    },
    totalCarbs: {
        type: Number,
        default: 0,
    },
    totalFat: {
        type: Number,
        default: 0,
    },
});

// Calculate totals before saving
dietPlanSchema.pre('save', function (next) {
    this.totalCalories = this.items.reduce((acc, item) => acc + item.calories, 0);
    this.totalProtein = this.items.reduce((acc, item) => acc + item.protein, 0);
    this.totalCarbs = this.items.reduce((acc, item) => acc + item.carbs, 0);
    this.totalFat = this.items.reduce((acc, item) => acc + item.fat, 0);
    next();
});

const DietPlan = mongoose.model('DietPlan', dietPlanSchema);

module.exports = DietPlan;
