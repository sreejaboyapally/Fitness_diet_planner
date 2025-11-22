const express = require('express');
const router = express.Router();
const DietPlan = require('../models/DietPlan');
const { protect } = require('../middleware/authMiddleware');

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

module.exports = router;
