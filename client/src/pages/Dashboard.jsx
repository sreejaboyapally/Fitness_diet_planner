import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CircularProgress from '../components/CircularProgress';
import HealthCoach from '../components/HealthCoach';

const Dashboard = ({ user: initialUser, setUser }) => {
    const [user, setLocalUser] = useState(initialUser);
    const [dietPlans, setDietPlans] = useState([]);
    const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', mealType: 'breakfast' });
    const [weight, setWeight] = useState('');
    const [isCalculating, setIsCalculating] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [message, setMessage] = useState(null);
    const [isCustomInput, setIsCustomInput] = useState(false);

    const navigate = useNavigate();

    // Water Intake State (Local for now)
    const [waterIntake, setWaterIntake] = useState(0);
    const WATER_GOAL = 8;

    // Health Stats State
    const [healthStats, setHealthStats] = useState({
        bmi: 0,
        bmiCategory: '',
        dailyCalories: 0,
        suggestions: []
    });

    // Recommendation State
    const [recommendations, setRecommendations] = useState(null);
    const [loadingRecs, setLoadingRecs] = useState(false);

    // Delete Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        type: null, // 'item' or 'plan'
        planId: null,
        itemId: null,
        message: ''
    });

    const PRESETS = [
        'Small Bowl (approx 150g)',
        'Medium Bowl (approx 250g)',
        'Large Bowl (approx 350g)'
    ];

    // Fetch fresh user data on mount
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${initialUser.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/auth/me', config);
                const updatedUser = { ...data, token: initialUser.token };
                setLocalUser(updatedUser);
                if (setUser) setUser(updatedUser);
            } catch (error) {
                console.error("Failed to fetch fresh user data:", error);
            }
        };
        if (initialUser && initialUser.token) fetchUserData();
    }, [initialUser, setUser]);

    useEffect(() => {
        if (user) calculateHealthStats();
    }, [user]);

    useEffect(() => {
        const fetchDietPlans = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/diet', config);
                setDietPlans(data);
            } catch (error) {
                console.error(error);
            }
        };
        if (user && user.token) fetchDietPlans();
    }, [user]);

    const calculateHealthStats = () => {
        if (!user || !user.height || !user.weight) {
            setHealthStats({ bmi: 'N/A', bmiCategory: 'Unknown', dailyCalories: 0, suggestions: [] });
            return;
        }
        const heightInMeters = user.height / 100;
        const bmi = (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
        let bmiCategory = '', suggestions = [];

        if (bmi < 18.5) {
            bmiCategory = 'Underweight';
            suggestions = ['Focus on nutrient-dense foods', 'Increase protein intake'];
        } else if (bmi >= 18.5 && bmi < 24.9) {
            bmiCategory = 'Normal Weight';
            suggestions = ['Maintain a balanced diet', 'Regular moderate exercise'];
        } else if (bmi >= 25 && bmi < 29.9) {
            bmiCategory = 'Overweight';
            suggestions = ['Control portion sizes', 'Limit processed sugars'];
        } else {
            bmiCategory = 'Obese';
            suggestions = ['Focus on lean proteins', 'Reduce carbohydrate intake'];
        }

        let bmr = user.gender === 'male'
            ? 10 * user.weight + 6.25 * user.height - 5 * user.age + 5
            : 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;

        const activityMultipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
        const tdee = Math.round(bmr * (activityMultipliers[user.activityLevel] || 1.2));

        setHealthStats({ bmi, bmiCategory, dailyCalories: tdee, suggestions });
    };

    const showNotification = (msg, type = 'success') => {
        setMessage({ text: msg, type });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        if (setUser) setUser(null);
        // We do NOT call navigate('/login') here.
        // We rely on App.jsx to detect user=null and redirect.
        // This prevents the race condition where Login page sees old user state and redirects back.
    };

    const handleAddFood = async (e) => {
        e.preventDefault();
        if (!newFood.name || !weight) {
            showNotification('Please enter food name and portion size', 'error');
            return;
        }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const foodItem = {
                name: newFood.name,
                weight: weight,
                calories: Number(newFood.calories) || 0,
                protein: Number(newFood.protein) || 0,
                carbs: Number(newFood.carbs) || 0,
                fat: Number(newFood.fat) || 0,
                mealType: newFood.mealType || 'snack'
            };

            const { data } = await axios.post('http://localhost:5000/api/diet', { items: [foodItem] }, config);

            const existingPlanIndex = dietPlans.findIndex(p => p._id === data._id);
            if (existingPlanIndex !== -1) {
                const updatedPlans = [...dietPlans];
                updatedPlans[existingPlanIndex] = data;
                setDietPlans(updatedPlans);
            } else {
                setDietPlans([...dietPlans, data]);
            }

            setShowAdd(false);
            setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '', mealType: 'breakfast' });
            setWeight('');
            setIsCustomInput(false);
            showNotification("Food added successfully!", 'success');
        } catch (error) {
            console.error("Error adding food:", error);
            showNotification(`Failed to add food: ${error.response?.data?.message || error.message}`, 'error');
        }
    };

    const handleCalculate = async () => {
        if (!newFood.name || !weight) {
            showNotification('Please enter food name and portion size', 'error');
            return;
        }
        setIsCalculating(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.post('http://localhost:5000/api/diet/calculate', {
                foodName: newFood.name,
                weight: weight
            }, config);
            setNewFood({ ...newFood, ...data });
        } catch (error) {
            console.error(error);
            showNotification('Failed to calculate nutrients', 'error');
        } finally {
            setIsCalculating(false);
        }
    };

    const fetchRecommendations = async () => {
        setLoadingRecs(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/diet/recommend', config);
            setRecommendations(data);
        } catch (error) {
            console.error("Error fetching recommendations:", error);
            showNotification('Failed to get recommendations', 'error');
        } finally {
            setLoadingRecs(false);
        }
    };

    const openDeleteModal = (type, planId, itemId = null) => {
        setConfirmModal({
            isOpen: true, type, planId, itemId,
            message: type === 'plan' ? 'Delete entire daily log?' : 'Delete this food item?'
        });
    };

    const confirmDelete = async () => {
        const { type, planId, itemId } = confirmModal;
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            if (type === 'plan') {
                await axios.delete(`http://localhost:5000/api/diet/${planId}`, config);
                setDietPlans(dietPlans.filter(plan => plan._id !== planId));
                showNotification('Daily log deleted', 'success');
            } else if (type === 'item') {
                const { data } = await axios.delete(`http://localhost:5000/api/diet/${planId}/item/${itemId}`, config);
                setDietPlans(dietPlans.map(plan => plan._id === planId ? data : plan));
                showNotification('Food item deleted', 'success');
            }
        } catch (error) {
            console.error("Error deleting:", error);
            showNotification('Failed to delete', 'error');
        } finally {
            setConfirmModal({ ...confirmModal, isOpen: false });
        }
    };

    // Calculations for Today
    const todayStr = new Date().toDateString();
    const todaysPlans = dietPlans.filter(p => new Date(p.date).toDateString() === todayStr);
    const consumed = {
        calories: todaysPlans.reduce((acc, p) => acc + (p.totalCalories || 0), 0),
        protein: todaysPlans.reduce((acc, p) => acc + (p.totalProtein || 0), 0),
        carbs: todaysPlans.reduce((acc, p) => acc + (p.totalCarbs || 0), 0),
        fat: todaysPlans.reduce((acc, p) => acc + (p.totalFat || 0), 0),
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900">
            {/* Navbar - Glassmorphism */}
            <nav className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-gray-200/50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-semibold tracking-tight text-gray-900">Fitness Planner</h1>
                        <div className="flex items-center space-x-6">
                            <span className="text-sm font-medium text-gray-500">Hi, {user.name}</span>
                            <button
                                onClick={handleLogout}
                                className="text-sm font-bold text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full transition-all"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                {message && (
                    <div className={`fixed top-24 right-6 z-50 px-6 py-3 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] font-medium text-white animate-fade-in-down ${message.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
                        {message.text}
                    </div>
                )}

                {/* Top Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-10">
                    {/* Calories Card */}
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 tracking-wide">Calories</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">{consumed.calories} <span className="text-sm font-medium text-gray-400">/ {healthStats.dailyCalories}</span></p>
                        </div>
                        <div className="w-14 h-14">
                            <CircularProgress value={consumed.calories} max={healthStats.dailyCalories || 2000} size={56} strokeWidth={5} color="#000000" label="" />
                        </div>
                    </div>
                    {/* Protein Card */}
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 tracking-wide">Protein</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">{consumed.protein}g</p>
                        </div>
                        <div className="w-12 h-12">
                            <CircularProgress value={consumed.protein} max={150} size={48} strokeWidth={4} color="#FF9500" label="" />
                        </div>
                    </div>
                    {/* Carbs Card */}
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 tracking-wide">Carbs</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">{consumed.carbs}g</p>
                        </div>
                        <div className="w-12 h-12">
                            <CircularProgress value={consumed.carbs} max={300} size={48} strokeWidth={4} color="#34C759" label="" />
                        </div>
                    </div>
                    {/* Fat Card */}
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 tracking-wide">Fat</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">{consumed.fat}g</p>
                        </div>
                        <div className="w-12 h-12">
                            <CircularProgress value={consumed.fat} max={70} size={48} strokeWidth={4} color="#FF3B30" label="" />
                        </div>
                    </div>
                    {/* BMI Card */}
                    <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-center">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-400 tracking-wide">BMI</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">{healthStats.bmi}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${healthStats.bmiCategory === 'Normal Weight' ? 'bg-green-100 text-green-800' :
                                    healthStats.bmiCategory === 'Overweight' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                                }`}>
                                {healthStats.bmiCategory === 'Normal Weight' ? 'Normal' : healthStats.bmiCategory}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Meals (2 cols) */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Header & Add Button */}
                        <div className="flex justify-between items-center px-2">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Today's Meals</h2>
                                <p className="text-gray-400 text-sm font-medium mt-1">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                            </div>
                            <button
                                onClick={() => setShowAdd(!showAdd)}
                                className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg shadow-gray-200 active:scale-95"
                            >
                                {showAdd ? 'Cancel' : '+ Add Meal'}
                            </button>
                        </div>

                        {/* Add Food Form */}
                        {showAdd && (
                            <div className="bg-white rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.06)] animate-fade-in-down">
                                <h3 className="text-xl font-bold mb-6 text-gray-900 tracking-tight">Add New Item</h3>
                                <form onSubmit={handleAddFood} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Food Name</label>
                                            <input
                                                value={newFood.name}
                                                onChange={e => setNewFood({ ...newFood, name: e.target.value })}
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-gray-900 font-medium focus:ring-2 focus:ring-black/5 transition-all"
                                                placeholder="e.g. Roti"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Meal Type</label>
                                            <select
                                                value={newFood.mealType}
                                                onChange={e => setNewFood({ ...newFood, mealType: e.target.value })}
                                                className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-gray-900 font-medium focus:ring-2 focus:ring-black/5 transition-all"
                                            >
                                                <option value="breakfast">Breakfast</option>
                                                <option value="lunch">Lunch</option>
                                                <option value="dinner">Dinner</option>
                                                <option value="snack">Snack</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Portion</label>
                                            {!isCustomInput ? (
                                                <div className="flex gap-2">
                                                    <select
                                                        value={weight}
                                                        onChange={e => e.target.value === 'custom' ? setIsCustomInput(true) : setWeight(e.target.value)}
                                                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-gray-900 font-medium focus:ring-2 focus:ring-black/5 transition-all"
                                                    >
                                                        <option value="" disabled>Select...</option>
                                                        {PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
                                                        <option value="custom">Custom...</option>
                                                    </select>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <input
                                                        value={weight}
                                                        onChange={e => setWeight(e.target.value)}
                                                        placeholder="e.g. 100g"
                                                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-gray-900 font-medium focus:ring-2 focus:ring-black/5 transition-all"
                                                        autoFocus
                                                    />
                                                    <button type="button" onClick={() => setIsCustomInput(false)} className="px-4 bg-gray-100 rounded-2xl text-gray-500 hover:bg-gray-200 transition-colors">✕</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleCalculate}
                                        disabled={isCalculating}
                                        className="w-full py-4 bg-gray-50 text-gray-900 rounded-2xl font-bold hover:bg-gray-100 transition-colors disabled:opacity-50"
                                    >
                                        {isCalculating ? 'Calculating...' : 'Calculate Macros (AI)'}
                                    </button>

                                    {/* Macro Preview */}
                                    <div className="grid grid-cols-4 gap-4 text-center">
                                        {['calories', 'protein', 'carbs', 'fat'].map(m => (
                                            <div key={m} className="bg-gray-50 rounded-2xl p-3">
                                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{m}</p>
                                                <p className="font-bold text-gray-900">{newFood[m] || '-'}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <button type="submit" className="w-full py-4 bg-black text-white rounded-2xl font-bold shadow-lg shadow-gray-200 hover:scale-[1.01] active:scale-[0.99] transition-all">
                                        Add to Log
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Meals List Grouped by Type */}
                        <div className="space-y-8">
                            {['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
                                const itemsForType = todaysPlans.flatMap(plan =>
                                    plan.items.filter(item => (item.mealType || 'snack') === type).map(item => ({ ...item, planId: plan._id }))
                                );

                                if (itemsForType.length === 0) return null;

                                return (
                                    <div key={type} className="bg-white rounded-[32px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                                        <h3 className="text-lg font-bold text-gray-900 mb-6 capitalize tracking-tight">{type}</h3>
                                        <div className="space-y-4">
                                            {itemsForType.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center group p-4 hover:bg-gray-50 rounded-2xl transition-all duration-200">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-md ${type === 'breakfast' ? 'bg-[#FF9500]' :
                                                                type === 'lunch' ? 'bg-[#007AFF]' :
                                                                    type === 'dinner' ? 'bg-[#AF52DE]' : 'bg-[#FF2D55]'
                                                            }`}>
                                                            <span className="font-bold uppercase text-sm">{type[0]}</span>
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-lg">{item.name}</p>
                                                            <p className="text-sm text-gray-500 font-medium">{item.weight}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-6">
                                                        <span className="font-bold text-gray-900 text-lg">{item.calories} <span className="text-sm font-medium text-gray-400">kcal</span></span>
                                                        <button
                                                            onClick={() => openDeleteModal('item', item.planId, item._id)}
                                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                                            title="Delete Item"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                            {todaysPlans.length === 0 && (
                                <div className="text-center py-20 bg-white rounded-[32px] border-2 border-dashed border-gray-100">
                                    <p className="text-gray-400 font-medium">No meals logged today.</p>
                                    <button onClick={() => setShowAdd(true)} className="mt-3 text-black font-bold hover:underline">Start tracking</button>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Right Column: Sidebar (1 col) */}
                    <div className="space-y-8">

                        {/* Water Intake */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-gray-900 tracking-tight">Water Intake</h3>
                                <span className="text-sm font-bold text-[#007AFF] bg-blue-50 px-3 py-1 rounded-full">{waterIntake * 250}ml</span>
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {[...Array(WATER_GOAL)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setWaterIntake(prev => prev === i + 1 ? i : i + 1)}
                                        className={`h-12 rounded-xl transition-all duration-300 ${i < waterIntake ? 'bg-[#007AFF] shadow-md shadow-blue-200' : 'bg-gray-100 hover:bg-gray-200'}`}
                                    ></button>
                                ))}
                            </div>
                            <p className="text-xs font-medium text-gray-400 mt-4 text-center">Goal: {WATER_GOAL} glasses ({WATER_GOAL * 250}ml)</p>
                        </div>

                        {/* Recommendations */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-gray-900 tracking-tight">Suggestions</h3>
                                <button onClick={fetchRecommendations} disabled={loadingRecs} className="text-xs font-bold bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-200 transition-colors">
                                    {loadingRecs ? '...' : 'Refresh'}
                                </button>
                            </div>
                            {recommendations ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between text-sm text-gray-500 font-medium mb-2">
                                        <span>Remaining Budget</span>
                                        <strong className="text-gray-900">{recommendations.remaining} kcal</strong>
                                    </div>
                                    <div className="space-y-3">
                                        {recommendations.recommendations?.slice(0, 3).map((rec, i) => (
                                            <div key={i} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                                <p className="font-bold text-gray-900 text-sm">{rec.name}</p>
                                                <p className="text-xs text-gray-500 mt-1">{rec.calories} kcal • P: {rec.protein}g</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-6">
                                    <p className="text-sm text-gray-400 mb-4 font-medium">Need inspiration?</p>
                                    <button onClick={fetchRecommendations} className="w-full py-3 bg-gray-900 text-white rounded-2xl text-sm font-bold shadow-lg shadow-gray-200 hover:scale-[1.02] transition-all">
                                        Get AI Suggestions
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal */}
            {confirmModal.isOpen && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl animate-fade-in-up">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">Confirm Delete</h3>
                        <p className="text-gray-500 mb-8 font-medium">{confirmModal.message}</p>
                        <div className="flex gap-4">
                            <button onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })} className="flex-1 py-3 text-gray-600 font-bold bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors">Cancel</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 text-white font-bold bg-[#FF3B30] rounded-2xl hover:bg-red-600 shadow-lg shadow-red-200 transition-colors">Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* AI Health Coach - Floating Chat Widget */}
            <HealthCoach user={user} />
        </div>
    );
};

export default Dashboard;
