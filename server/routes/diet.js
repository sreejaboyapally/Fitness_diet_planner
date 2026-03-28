import { Router } from 'express';
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = Router();

// Initialize Gemini
// Make sure GEMINI_API_KEY is in your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

import DietPlan from '../models/DietPlan.js';
import { protect } from '../middleware/authMiddleware.js';

// @desc    Get diet plans
// @route   GET /api/diet
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const dietPlans = await DietPlan.find({ user: req.user.id });
        res.status(200).json(dietPlans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create diet plan
// @route   POST /api/diet
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const dietPlan = await DietPlan.create({
            user: req.user.id,
            items: req.body.items,
        });
        res.status(200).json(dietPlan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update diet plan
// @route   PUT /api/diet/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        const dietPlan = await DietPlan.findById(req.params.id);

        if (!dietPlan) {
            return res.status(404).json({ message: 'Diet plan not found' });
        }

        // Check for user
        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // Make sure the logged in user matches the diet plan user
        if (dietPlan.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedDietPlan = await DietPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.status(200).json(updatedDietPlan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete diet plan
// @route   DELETE /api/diet/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const dietPlan = await DietPlan.findById(req.params.id);

        if (!dietPlan) {
            return res.status(404).json({ message: 'Diet plan not found' });
        }

        // Check for user
        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // Make sure the logged in user matches the diet plan user
        if (dietPlan.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await dietPlan.deleteOne();

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete specific food item from diet plan
// @route   DELETE /api/diet/:id/item/:itemId
// @access  Private
router.delete('/:id/item/:itemId', protect, async (req, res) => {
    try {
        const dietPlan = await DietPlan.findById(req.params.id);

        if (!dietPlan) {
            return res.status(404).json({ message: 'Diet plan not found' });
        }

        // Check for user
        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // Make sure the logged in user matches the diet plan user
        if (dietPlan.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Remove item
        const initialLength = dietPlan.items.length;
        dietPlan.items = dietPlan.items.filter(item => item._id.toString() !== req.params.itemId);

        if (dietPlan.items.length === initialLength) {
            return res.status(404).json({ message: 'Item not found in diet plan' });
        }

        await dietPlan.save(); // This triggers the pre-save hook to recalculate totals

        res.status(200).json(dietPlan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get food recommendations based on remaining calories
// @route   GET /api/diet/recommend
// @access  Private
router.get('/recommend', protect, async (req, res) => {
    try {
        const user = req.user;

        // 1. Calculate TDEE (Mifflin-St Jeor Equation)
        let bmr;
        if (user.gender === 'male') {
            bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
        } else {
            bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
        }

        let activityMultiplier;
        switch (user.activityLevel) {
            case 'sedentary': activityMultiplier = 1.2; break;
            case 'light': activityMultiplier = 1.375; break;
            case 'moderate': activityMultiplier = 1.55; break;
            case 'active': activityMultiplier = 1.725; break;
            case 'very_active': activityMultiplier = 1.9; break;
            default: activityMultiplier = 1.2;
        }

        const tdee = Math.round(bmr * activityMultiplier);

        // 2. Calculate Consumed Calories Today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find diet plan for today (created >= today 00:00:00)
        // Note: This assumes one diet plan per day or we take the latest. 
        // Based on previous code, it seems we might have multiple or one. 
        // Let's assume we want to sum up ALL diet plans for today if there are multiple, 
        // or just find the one for today. 
        // The previous code `DietPlan.find({ user: req.user.id })` returns all.
        // Let's find one for today or create a logic to sum if needed.
        // For simplicity and typical app logic, we'll assume one plan per day or we just find the one that matches today's date string if we stored it that way, 
        // but the model has `date: { type: Date, default: Date.now }`.
        // So we search for entries >= today start and < tomorrow start.

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dietPlans = await DietPlan.find({
            user: user.id,
            date: { $gte: today, $lt: tomorrow }
        });

        // Sum up total calories from all plans found for today (in case there are multiple entries)
        const consumed = dietPlans.reduce((acc, plan) => acc + plan.totalCalories, 0);

        const remaining = tdee - consumed;

        // 3. Get Recommendations from Gemini
        let recommendations = [];
        if (remaining > 100) { // Only recommend if there's a reasonable amount left
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            const prompt = `Suggest 5 healthy Indian food items or meals that I can eat. I have ${remaining} calories left for the day. 
             My goal is to stay healthy. 
             Return ONLY a JSON array of objects, where each object has "name" (string), "calories" (number), "protein" (number), "carbs" (number), "fat" (number).
             Do not include any markdown formatting or backticks.
             Example: [{"name": "Dal Tadka (1 bowl)", "calories": 180, "protein": 8, "carbs": 20, "fat": 6}]`;

            const result = await model.generateContent(prompt);
            const response = result.response;
            const text = response.text();
            const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
            try {
                recommendations = JSON.parse(jsonStr);
            } catch (e) {
                console.error("Failed to parse Gemini response", text);
                // Fallback or empty recommendations
            }
        }

        res.status(200).json({
            tdee,
            consumed,
            remaining,
            recommendations
        });

    } catch (error) {
        console.error("Recommendation Error:", error);
        res.status(500).json({ message: 'Failed to get recommendations' });
    }
});

// @desc    Calculate nutrients using Gemini API
// @route   POST /api/diet/calculate
// @access  Private
router.post('/calculate', protect, async (req, res) => {
    const { foodName, weight } = req.body;

    if (!foodName || !weight) {
        return res.status(400).json({ message: 'Please provide food name and weight' });
    }

    try {
        console.log("Using API Key:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 5) + "..." : "undefined");
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `Calculate the approximate calories, protein (g), carbs (g), and fat (g) for ${weight} of ${foodName}. 
        Return ONLY a JSON object with the following keys: "calories", "protein", "carbs", "fat". 
        Do not include any markdown formatting or backticks. 
        Example output: {"calories": 100, "protein": 5, "carbs": 10, "fat": 2}`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Clean up the text to ensure it's valid JSON
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const nutrientData = JSON.parse(jsonStr);

        res.status(200).json(nutrientData);
    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({ message: 'Failed to calculate nutrients' });
    }
});

export default router;
