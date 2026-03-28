import React from 'react';
import { Link } from 'react-router-dom';
import lifestyleImage from '../assets/lifestyle.png';

const Landing = () => {
    return (
        <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-black selection:text-white">
            {/* Navbar */}
            {/* Navbar */}
            <nav className="container mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-3 items-center sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-50">
                <div className="text-xl font-bold tracking-tight justify-self-start">
                    FitTrack.
                </div>
                <div className="hidden md:flex justify-center space-x-8 text-sm font-medium">
                    <a href="#features" className="text-gray-500 hover:text-black transition">Features</a>
                    <a href="#how-it-works" className="text-gray-500 hover:text-black transition">How it Works</a>
                </div>
                <div className="flex items-center space-x-4 text-sm font-medium justify-self-end">
                    <Link to="/login" className="text-gray-500 hover:text-black transition">Log in</Link>
                    <Link to="/register" className="bg-black text-white px-5 py-2.5 rounded-full hover:bg-gray-800 transition shadow-lg shadow-gray-200/50">
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="container mx-auto px-6 py-16 md:py-24">
                <div className="flex flex-col md:flex-row items-start gap-12 md:gap-20">
                    <div className="md:w-1/2 animate-fade-in-up md:pt-12">
                        <span className="inline-block py-1 px-3 rounded-full bg-gray-100 text-gray-600 text-xs font-bold tracking-wider mb-6 uppercase">
                            New Way to Track
                        </span>
                        <h1 className="text-5xl md:text-7xl font-medium leading-tight mb-8 tracking-tight">
                            Eat well,<br />
                            live better.
                        </h1>
                        <p className="text-gray-500 text-lg md:text-xl mb-10 leading-relaxed max-w-md font-light">
                            A simple way to track your nutrition and build healthy habits that last. No complex charts, just clarity.
                        </p>
                        <div className="flex items-center gap-6">
                            <Link to="/register" className="bg-black text-white px-8 py-4 rounded-full font-medium text-lg hover:bg-gray-800 transition shadow-xl shadow-gray-200/50 transform hover:-translate-y-1">
                                Start your journey
                            </Link>
                            <Link to="/login" className="text-gray-600 hover:text-black font-medium flex items-center gap-2 transition">
                                Sign in <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    </div>
                    <div className="md:w-1/2 relative animate-fade-in-up delay-100">
                        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-gray-50 shadow-2xl shadow-gray-200/50">
                            <img
                                src={lifestyleImage}
                                alt="Healthy lifestyle"
                                className="w-full h-full object-cover hover:scale-105 transition duration-1000 ease-out"
                            />
                        </div>
                    </div>
                </div>
            </header>

            {/* Features Section */}
            <section id="features" className="py-24 bg-gray-50">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold tracking-tight mb-4">Everything you need, nothing you don't.</h2>
                        <p className="text-gray-500">We stripped away the clutter to focus on the essentials of nutrition tracking.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition duration-300">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-6 text-2xl">📊</div>
                            <h3 className="text-xl font-medium mb-3">Track Simply</h3>
                            <p className="text-gray-500 leading-relaxed text-sm">Log meals in seconds. We focus on what matters—your nutrition, not the noise.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition duration-300">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-6 text-2xl">🥗</div>
                            <h3 className="text-xl font-medium mb-3">Eat Smart</h3>
                            <p className="text-gray-500 leading-relaxed text-sm">Get personalized insights that adapt to your lifestyle and goals automatically.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition duration-300">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-6 text-2xl">📈</div>
                            <h3 className="text-xl font-medium mb-3">See Progress</h3>
                            <p className="text-gray-500 leading-relaxed text-sm">Watch your journey unfold with clean, understandable visuals and trends.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How it Works Section */}
            <section id="how-it-works" className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col md:flex-row gap-12 items-center">
                        <div className="md:w-1/2">
                            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">Simple steps to a<br />healthier you.</h2>
                            <div className="space-y-8">
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">1</div>
                                    <div>
                                        <h4 className="font-bold text-lg mb-1">Set your goals</h4>
                                        <p className="text-gray-500 text-sm">Tell us about yourself and what you want to achieve.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">2</div>
                                    <div>
                                        <h4 className="font-bold text-lg mb-1">Log your meals</h4>
                                        <p className="text-gray-500 text-sm">Search our database or add custom foods quickly.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">3</div>
                                    <div>
                                        <h4 className="font-bold text-lg mb-1">Get insights</h4>
                                        <p className="text-gray-500 text-sm">See your macro breakdown and adjust as you go.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="md:w-1/2 bg-gray-50 rounded-2xl p-8 border border-gray-100">
                            {/* Abstract UI Mockup */}
                            <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm mx-auto transform rotate-2 hover:rotate-0 transition duration-500">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                    <div className="h-8 w-8 bg-green-100 rounded-full text-green-600 flex items-center justify-center text-xs">✓</div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <div className="flex gap-3">
                                            <div className="w-10 h-10 bg-orange-100 rounded-lg"></div>
                                            <div>
                                                <div className="h-3 w-20 bg-gray-200 rounded mb-1"></div>
                                                <div className="h-2 w-12 bg-gray-100 rounded"></div>
                                            </div>
                                        </div>
                                        <div className="h-4 w-8 bg-gray-200 rounded"></div>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <div className="flex gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg"></div>
                                            <div>
                                                <div className="h-3 w-24 bg-gray-200 rounded mb-1"></div>
                                                <div className="h-2 w-12 bg-gray-100 rounded"></div>
                                            </div>
                                        </div>
                                        <div className="h-4 w-8 bg-gray-200 rounded"></div>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <div className="flex gap-3">
                                            <div className="w-10 h-10 bg-green-100 rounded-lg"></div>
                                            <div>
                                                <div className="h-3 w-16 bg-gray-200 rounded mb-1"></div>
                                                <div className="h-2 w-12 bg-gray-100 rounded"></div>
                                            </div>
                                        </div>
                                        <div className="h-4 w-8 bg-gray-200 rounded"></div>
                                    </div>
                                </div>
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                                        <span>Protein</span>
                                        <span>Carbs</span>
                                        <span>Fat</span>
                                    </div>
                                    <div className="flex h-2 rounded-full overflow-hidden">
                                        <div className="w-[40%] bg-black"></div>
                                        <div className="w-[35%] bg-gray-400"></div>
                                        <div className="w-[25%] bg-gray-200"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>



            {/* CTA Section */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6 text-center">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">Ready to start?</h2>
                    <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">Join thousands of others who are taking control of their nutrition today.</p>
                    <Link to="/register" className="bg-black text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-800 transition shadow-xl shadow-gray-200/50">
                        Create free account
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-50 py-12 border-t border-gray-200">
                <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-xl font-bold tracking-tight">FitTrack.</div>
                    <div className="flex gap-6 text-gray-500 text-sm">
                        <a href="#" className="hover:text-black transition">Privacy</a>
                        <a href="#" className="hover:text-black transition">Terms</a>
                        <a href="#" className="hover:text-black transition">Contact</a>
                    </div>
                    <div className="text-gray-400 text-sm">
                        &copy; {new Date().getFullYear()} FitTrack Inc.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
