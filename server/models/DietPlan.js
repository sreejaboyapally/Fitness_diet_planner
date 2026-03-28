import { Schema, model } from 'mongoose';

const foodItemSchema = new Schema({
    name: { type: String, required: true },
    weight: { type: String, required: true }, // in grams or description
    calories: { type: Number, required: true },
    protein: { type: Number, required: true }, // in grams
    carbs: { type: Number, required: true }, // in grams
    fat: { type: Number, required: true }, // in grams
    mealType: {
        type: String,
        enum: ['breakfast', 'lunch', 'dinner', 'snack'],
        default: 'snack'
    }
});

const dietPlanSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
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
dietPlanSchema.pre('save', async function () {
    this.totalCalories = this.items.reduce((acc, item) => acc + item.calories, 0);
    this.totalProtein = this.items.reduce((acc, item) => acc + item.protein, 0);
    this.totalCarbs = this.items.reduce((acc, item) => acc + item.carbs, 0);
    this.totalFat = this.items.reduce((acc, item) => acc + item.fat, 0);
});

const DietPlan = model('DietPlan', dietPlanSchema);

export default DietPlan;
