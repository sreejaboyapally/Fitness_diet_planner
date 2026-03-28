import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import DietPlan from '../models/DietPlan.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Build a rich system prompt based on the user's current health context
 */
function buildSystemPrompt(user, healthCtx) {
    const { tdee, consumed, bmi, bmiCategory } = healthCtx;
    const remaining = tdee - consumed.calories;

    return `You are a friendly, expert AI Health Coach embedded in a Fitness Diet Planner app.

## User Profile
- Name: ${user.name}
- Age: ${user.age} years
- Gender: ${user.gender}
- Height: ${user.height} cm
- Weight: ${user.weight} kg
- Activity Level: ${user.activityLevel}

## Today's Nutrition Status
- BMI: ${bmi} (${bmiCategory})
- Daily Calorie Goal (TDEE): ${tdee} kcal
- Calories Consumed Today: ${consumed.calories} kcal
- Remaining Calories: ${remaining} kcal
- Protein Consumed: ${consumed.protein}g
- Carbs Consumed: ${consumed.carbs}g
- Fat Consumed: ${consumed.fat}g

## Your Persona & Rules
- You are warm, supportive, and encouraging — never judgmental.
- Always give **practical, actionable** advice tailored to the user's exact current stats.
- When recommending foods, prioritize Indian cuisine since the app targets Indian users.
- Keep answers concise (2-4 sentences) unless the user asks for more detail.
- If the user asks about calories/macros, always refer to the TODAY values above.
- Use simple markdown formatting (bold, bullet points) to make responses scannable.
- Never make up medical diagnoses. Recommend consulting a doctor for medical concerns.
- Today's date: ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
}

/**
 * @desc    Chat with AI Health Coach (streaming)
 * @route   POST /api/chat
 * @access  Private
 */
router.post('/', protect, async (req, res) => {
    const { messages } = req.body;
    const user = req.user;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ message: 'Messages array is required' });
    }

    try {
        // --- Compute health context ---
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dietPlans = await DietPlan.find({
            user: user.id,
            date: { $gte: today, $lt: tomorrow },
        });

        const consumed = {
            calories: dietPlans.reduce((acc, p) => acc + (p.totalCalories || 0), 0),
            protein: Math.round(dietPlans.reduce((acc, p) => acc + (p.totalProtein || 0), 0)),
            carbs: Math.round(dietPlans.reduce((acc, p) => acc + (p.totalCarbs || 0), 0)),
            fat: Math.round(dietPlans.reduce((acc, p) => acc + (p.totalFat || 0), 0)),
        };

        let bmr;
        if (user.gender === 'male') {
            bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
        } else {
            bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
        }
        const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
        const tdee = Math.round(bmr * (multipliers[user.activityLevel] || 1.2));

        const heightM = user.height / 100;
        const bmi = (user.weight / (heightM * heightM)).toFixed(1);
        let bmiCategory = 'Normal Weight';
        if (bmi < 18.5) bmiCategory = 'Underweight';
        else if (bmi >= 25 && bmi < 30) bmiCategory = 'Overweight';
        else if (bmi >= 30) bmiCategory = 'Obese';

        // --- Build Gemini chat ---
        const systemPrompt = buildSystemPrompt(user, { tdee, consumed, bmi, bmiCategory });

        // Use gemini-2.5-flash (same as diet.js — proven working)
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Inject system context as the first history exchange for max compatibility
        const systemHistory = [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: 'Understood! I am your AI Health Coach and I have full context of your profile and today\'s nutrition. How can I help you?' }] },
        ];

        // Convert conversation history (all except last message)
        const conversationHistory = messages.slice(0, -1).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
        }));

        const lastMessage = messages[messages.length - 1];
        const chat = model.startChat({ history: [...systemHistory, ...conversationHistory] });

        // --- Stream response ---
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders();

        const streamResult = await chat.sendMessageStream(lastMessage.content);

        for await (const chunk of streamResult.stream) {
            const text = chunk.text();
            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }

        res.write('data: [DONE]\n\n');
        res.end();
    } catch (error) {
        console.error('Chat API Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Failed to get response from Health Coach' });
        } else {
            res.write(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`);
            res.end();
        }
    }
});

export default router;
