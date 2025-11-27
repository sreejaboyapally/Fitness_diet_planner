
import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ user, setUser }) => {
    const [dietPlans, setDietPlans] = useState([]);
    const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    const [weight, setWeight] = useState('');
    const [isCalculating, setIsCalculating] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [message, setMessage] = useState(null);
    const [isCustomInput, setIsCustomInput] = useState(false);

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

    useEffect(() => {
        const fetchDietPlans = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` },
                };
                const { data } = await axios.get('http://localhost:5000/api/diet', config);
                setDietPlans(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchDietPlans();
    }, [user]);

    const showNotification = (msg, type = 'success') => {
        setMessage({ text: msg, type });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const handleAddFood = async (e) => {
        e.preventDefault();

        if (!newFood.name && !weight) {
            showNotification('Please enter food name and portion size', 'error');
            return;
        }
        if (!newFood.name) {
            showNotification('Please enter food name', 'error');
            return;
        }
        if (!weight) {
            showNotification('Please select a portion size or enter a custom weight', 'error');
            return;
        }

        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };

            const foodItem = {
                name: newFood.name,
                weight: weight,
                calories: Number(newFood.calories) || 0,
                protein: Number(newFood.protein) || 0,
                carbs: Number(newFood.carbs) || 0,
                fat: Number(newFood.fat) || 0
            };

            const { data } = await axios.post('http://localhost:5000/api/diet', {
                items: [foodItem]
            }, config);

            setDietPlans([...dietPlans, data]);
            setShowAdd(false);
            setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '' });
            setWeight('');
            setIsCustomInput(false);
            showNotification("Food added successfully!", 'success');
        } catch (error) {
            console.error("Error adding food:", error);
            showNotification(`Failed to add food: ${error.response?.data?.message || error.message}`, 'error');
        }
    };

    const handleCalculate = async () => {
        if (!newFood.name && !weight) {
            showNotification('Please enter food name and portion size', 'error');
            return;
        }
        if (!newFood.name) {
            showNotification('Please enter food name', 'error');
            return;
        }
        if (!weight) {
            showNotification('Please select a portion size or enter a custom weight', 'error');
            return;
        }

        setIsCalculating(true);
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            const { data } = await axios.post('http://localhost:5000/api/diet/calculate', {
                foodName: newFood.name,
                weight: weight
            }, config);

            setNewFood({
                ...newFood,
                calories: data.calories,
                protein: data.protein,
                carbs: data.carbs,
                fat: data.fat
            });
        } catch (error) {
            console.error(error);
            showNotification('Failed to calculate nutrients', 'error');
        } finally {
            setIsCalculating(false);
        }
    };

    // Open Modal
    const openDeleteModal = (type, planId, itemId = null) => {
        setConfirmModal({
            isOpen: true,
            type,
            planId,
            itemId,
            message: type === 'plan'
                ? 'Are you sure you want to delete this entire daily log?'
                : 'Are you sure you want to delete this food item?'
        });
    };

    // Close Modal
    const closeDeleteModal = () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
    };

    // Execute Delete
    const confirmDelete = async () => {
        const { type, planId, itemId } = confirmModal;
        const config = {
            headers: { Authorization: `Bearer ${user.token}` },
        };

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
            closeDeleteModal();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 relative">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-100 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold tracking-tight text-black">Fitness Planner</h1>
                        </div>
                        <div className="flex items-center space-x-6">
                            <span className="text-sm font-medium text-gray-600">Hi, {user.name}</span>
                            <button
                                onClick={handleLogout}
                                className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                {message && (
                    <div className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-xl font-medium transition-all duration-300 ease-in-out ${message.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                        {message.text}
                    </div>
                )}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Your Diet Plans</h2>
                        <p className="text-gray-500 mt-1">Track your daily nutrition and goals.</p>
                    </div>
                    <button
                        onClick={() => setShowAdd(!showAdd)}
                        className="px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-all shadow-lg shadow-gray-200/50"
                    >
                        {showAdd ? 'Cancel' : '+ Add New Entry'}
                    </button>
                </div>

                {showAdd && (
                    <div className="card-minimal mb-10 animate-fade-in-down">
                        <h3 className="text-lg font-bold mb-6">Add Food Item</h3>
                        <form onSubmit={handleAddFood} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                <div className="md:col-span-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Food Name</label>
                                    <input
                                        placeholder="e.g. Chicken Breast"
                                        value={newFood.name}
                                        onChange={e => setNewFood({ ...newFood, name: e.target.value })}
                                        className="input-minimal w-full"
                                        required
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {isCustomInput ? 'Custom Weight' : 'Portion Size'}
                                    </label>
                                    {!isCustomInput ? (
                                        <select
                                            value={weight}
                                            onChange={e => {
                                                if (e.target.value === 'custom') {
                                                    setIsCustomInput(true);
                                                    setWeight('');
                                                } else {
                                                    setWeight(e.target.value);
                                                }
                                            }}
                                            className="input-minimal w-full"
                                        >
                                            <option value="" disabled>Select size</option>
                                            {PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
                                            <option value="custom">Custom Weight...</option>
                                        </select>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="e.g. 100g"
                                                value={weight}
                                                onChange={e => setWeight(e.target.value)}
                                                className="input-minimal w-full"
                                                autoFocus
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsCustomInput(false);
                                                    setWeight('');
                                                }}
                                                className="px-3 py-2 bg-gray-100 rounded-xl hover:bg-gray-200 text-gray-500 transition-colors"
                                                title="Back to presets"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="md:col-span-3">
                                    <button
                                        type="button"
                                        onClick={handleCalculate}
                                        disabled={isCalculating}
                                        className="w-full h-[42px] bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-all disabled:opacity-50 text-sm flex items-center justify-center"
                                    >
                                        {isCalculating ? (
                                            <span className="flex items-center gap-2">
                                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Calculating...
                                            </span>
                                        ) : 'Calculate Macros'}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Calories</label>
                                    <input
                                        type="number"
                                        placeholder="-"
                                        value={newFood.calories}
                                        readOnly
                                        className="input-minimal bg-gray-100 w-full text-center font-medium text-gray-500 cursor-default focus:ring-0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Protein (g)</label>
                                    <input
                                        type="number"
                                        placeholder="-"
                                        value={newFood.protein}
                                        readOnly
                                        className="input-minimal bg-gray-100 w-full text-center font-medium text-gray-500 cursor-default focus:ring-0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Carbs (g)</label>
                                    <input
                                        type="number"
                                        placeholder="-"
                                        value={newFood.carbs}
                                        readOnly
                                        className="input-minimal bg-gray-100 w-full text-center font-medium text-gray-500 cursor-default focus:ring-0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Fat (g)</label>
                                    <input
                                        type="number"
                                        placeholder="-"
                                        value={newFood.fat}
                                        readOnly
                                        className="input-minimal bg-gray-100 w-full text-center font-medium text-gray-500 cursor-default focus:ring-0"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <button type="submit" className="w-full py-3 bg-black text-white rounded-xl font-bold text-lg hover:bg-gray-800 transition-all shadow-lg shadow-gray-200/50 transform hover:-translate-y-0.5">
                                    Add to Daily Log
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {dietPlans.map((plan) => (
                        <div key={plan._id} className="card-minimal hover:shadow-md transition-shadow duration-200 relative group/card">
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-50">
                                <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    {new Date(plan.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                </p>
                                <div className="flex items-center gap-2">
                                    <div className="bg-black text-white text-xs font-bold px-2 py-1 rounded-lg">
                                        {plan.totalCalories} kcal
                                    </div>
                                    <button
                                        onClick={() => openDeleteModal('plan', plan._id)}
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 transition-all p-2 rounded-lg"
                                        title="Delete entire log"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                {plan.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800 text-sm">{item.name}</span>
                                            <span className="text-xs text-gray-500 font-medium">{item.weight}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right mr-2">
                                                <span className="block font-bold text-gray-900 text-sm">{item.calories}</span>
                                                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">kcal</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-50">
                                <div className="text-center">
                                    <p className="text-xs text-gray-400 uppercase">Protein</p>
                                    <p className="font-bold text-gray-900">{plan.totalProtein}g</p>
                                </div>
                                <div className="text-center border-l border-gray-100">
                                    <p className="text-xs text-gray-400 uppercase">Carbs</p>
                                    <p className="font-bold text-gray-900">{plan.totalCarbs}g</p>
                                </div>
                                <div className="text-center border-l border-gray-100">
                                    <p className="text-xs text-gray-400 uppercase">Fat</p>
                                    <p className="font-bold text-gray-900">{plan.totalFat}g</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            {confirmModal.isOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Deletion</h3>
                        <p className="text-gray-500 mb-6">{confirmModal.message}</p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={closeDeleteModal}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors shadow-lg shadow-red-200"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
