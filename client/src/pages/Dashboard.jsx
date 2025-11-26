import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ user, setUser }) => {
    const [dietPlans, setDietPlans] = useState([]);
    const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    const [weight, setWeight] = useState('');
    const [isCalculating, setIsCalculating] = useState(false);
    const [showAdd, setShowAdd] = useState(false);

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

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const handleAddFood = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            
            const foodItem = {
                name: newFood.name,
                calories: Number(newFood.calories) || 0,
                protein: Number(newFood.protein) || 0,
                carbs: Number(newFood.carbs) || 0,
                fat: Number(newFood.fat) || 0
            };

            console.log("Sending food item:", foodItem);

            const { data } = await axios.post('http://localhost:5000/api/diet', {
                items: [foodItem]
            }, config);
            
            console.log("Response:", data);
            setDietPlans([...dietPlans, data]);
            setShowAdd(false);
            setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '' });
            setWeight('');
            alert("Food added successfully!");
        } catch (error) {
            console.error("Error adding food:", error);
            alert(`Failed to add food: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleCalculate = async () => {
        if (!newFood.name || !weight) {
            alert('Please enter food name and weight');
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
            alert('Failed to calculate nutrients');
        } finally {
            setIsCalculating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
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
                        <form onSubmit={handleAddFood} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                            <div className="lg:col-span-2">
                                <input placeholder="Food Name" value={newFood.name} onChange={e => setNewFood({ ...newFood, name: e.target.value })} className="input-minimal" required />
                            </div>
                            <div className="lg:col-span-1">
                                <input 
                                    type="text" 
                                    placeholder="Weight (e.g. 100g)" 
                                    value={weight} 
                                    onChange={e => setWeight(e.target.value)} 
                                    className="input-minimal" 
                                    required
                                />
                            </div>
                            <div className="lg:col-span-1">
                                <button 
                                    type="button" 
                                    onClick={handleCalculate}
                                    disabled={isCalculating}
                                    className="w-full h-full bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-all disabled:opacity-50 text-sm"
                                >
                                    {isCalculating ? '...' : 'Calculate'}
                                </button>
                            </div>
                            <input type="number" placeholder="Cals" value={newFood.calories} onChange={e => setNewFood({ ...newFood, calories: e.target.value })} className="input-minimal bg-gray-100" required />
                            <input type="number" placeholder="Prot" value={newFood.protein} onChange={e => setNewFood({ ...newFood, protein: e.target.value })} className="input-minimal bg-gray-100" required />
                            <input type="number" placeholder="Carbs" value={newFood.carbs} onChange={e => setNewFood({ ...newFood, carbs: e.target.value })} className="input-minimal bg-gray-100" required />
                            <input type="number" placeholder="Fat" value={newFood.fat} onChange={e => setNewFood({ ...newFood, fat: e.target.value })} className="input-minimal bg-gray-100" required />
                            <button type="submit" className="lg:col-span-6 btn-primary mt-2">Save Entry</button>
                        </form>
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {dietPlans.map((plan) => (
                        <div key={plan._id} className="card-minimal hover:shadow-md transition-shadow duration-200">
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-50">
                                <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    {new Date(plan.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                </p>
                                <div className="bg-black text-white text-xs font-bold px-2 py-1 rounded-lg">
                                    {plan.totalCalories} kcal
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                {plan.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm">
                                        <span className="font-medium text-gray-700">{item.name}</span>
                                        <span className="text-gray-400">{item.calories}</span>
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
        </div>
    );
};

export default Dashboard;
