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
