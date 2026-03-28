import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = ({ setUser }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        age: '',
        gender: 'male',
        height: '',
        weight: '',
        activityLevel: 'moderate',
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/register', formData);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 py-10">
            <div className="w-full max-w-lg p-8 glass rounded-2xl shadow-xl">
                <div className="mb-6">
                    <Link to="/" className="text-sm text-gray-500 hover:text-black flex items-center gap-1 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900">Create account</h2>
                    <p className="text-sm text-gray-500 mt-2">Start your fitness journey today</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-500 text-sm rounded-lg border border-red-100 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <input name="name" placeholder="Full Name" onChange={handleChange} className="input-minimal" required />
                        <input name="email" type="email" placeholder="Email Address" onChange={handleChange} className="input-minimal" required />
                        <input name="password" type="password" placeholder="Password" onChange={handleChange} className="input-minimal" required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <input name="age" type="number" placeholder="Age" onChange={handleChange} className="input-minimal" required />
                        <select name="gender" onChange={handleChange} className="input-minimal bg-white">
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <input name="height" type="number" placeholder="Height (cm)" onChange={handleChange} className="input-minimal" required />
                        <input name="weight" type="number" placeholder="Weight (kg)" onChange={handleChange} className="input-minimal" required />
                    </div>

                    <select name="activityLevel" onChange={handleChange} className="input-minimal bg-white">
                        <option value="sedentary">Sedentary (Little exercise)</option>
                        <option value="light">Light (Exercise 1-3 days/week)</option>
                        <option value="moderate">Moderate (Exercise 3-5 days/week)</option>
                        <option value="active">Active (Exercise 6-7 days/week)</option>
                        <option value="very_active">Very Active (Physical job)</option>
                    </select>

                    <button type="submit" className="btn-primary mt-4">
                        Create Account
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <Link to="/login" className="font-medium text-black hover:underline">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
