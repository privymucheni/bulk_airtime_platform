import Navbar from './Navbar';

export default function HeroSection() {
    return (
        <section className="min-h-screen bg-gradient-to-br from-[#0a1628] via-[#0f2847] to-[#1a3a5c] relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full filter blur-3xl"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-500 rounded-full filter blur-3xl"></div>
            </div>

            <div className="relative z-10">
                <Navbar />

                <div className="max-w-7xl mx-auto px-6 pt-20 pb-32">
                    <div className="max-w-4xl">
                        {/* Main Heading */}
                        <h1 className="text-7xl md:text-8xl font-black text-white mb-6 leading-tight">
                            Automated Bulk
                        </h1>

                        {/* Decorative Gradient Bar */}
                        <div className="w-64 h-2 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full mb-8"></div>

                        {/* Subtext */}
                        <p className="text-xl text-gray-300 mb-12 max-w-2xl leading-relaxed">
                            Streamline your telecommunications operations with our powerful dashboard.
                            Distribute airtime at scale, track transactions in real-time, and manage
                            your entire operation from a single platform.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap gap-4">
                            <button className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-teal-500 text-white font-semibold rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2">
                                Admin Dashboard
                                <svg
                                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </button>

                            <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-[#0a1628] transition-all duration-300">
                                User Portal
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

