import React from 'react'
import { FadeInUp } from '../UI/FadeInUp'
import { Scale, ShieldCheck, PenTool } from 'lucide-react'
import { motion } from 'framer-motion'

const DesignPhilosophySection = () => {
    // Marquee images
    const images = [
        "/landingPage/marquee-1.jpg",
        "/landingPage/marquee-2.jpg",
        "/landingPage/marquee-3.jpg",
        "/landingPage/marquee-4.jpg",
        "/landingPage/marquee-5.jpg",
    ];

    return (
        <section className="bg-[#111111] pt-[76px] pb-32 text-white overflow-hidden">
            <div className="container mx-auto px-6 md:px-18 relative z-10">
                {/* Main Heading & Subtitle */}
                <div className="mb-20 text-center max-w-5xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight mb-8 flex flex-col items-center">
                        <FadeInUp delay={0.10}>
                            <span>
                                "Beautiful interiors should
                            </span>
                        </FadeInUp>
                        <FadeInUp delay={0.19}>
                            <span>
                                come with clarity, not
                            </span>
                        </FadeInUp>
                        <FadeInUp delay={0.21}>
                            <span>
                                confusion."
                            </span>
                        </FadeInUp>
                    </h2>

                    <FadeInUp delay={0.3}>
                        <p className="text-xl md:text-2xl text-gray-200 leading-relaxed font-small max-w-3xl mx-auto">
                            We design with intention creating spaces that reflect your style, not just trends.
                        </p>
                    </FadeInUp>
                </div>

                {/* Features Row */}
                <FadeInUp delay={0.4} amount={0.1}>
                    <div className="flex flex-col md:flex-row justify-center gap-12 md:gap-24 mb-24">
                        {[
                            { icon: Scale, text: 'Balance of style and function' },
                            { icon: ShieldCheck, text: 'Timeless results, built to last' },
                            { icon: PenTool, text: 'Thoughtful, detail driven process' }
                        ].map((item, index) => (
                            <div key={index} className="flex flex-col items-center text-center group">
                                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:bg-white/10 transition-all duration-300 border border-white/5 group-hover:border-white/20">
                                    <item.icon className="w-8 h-8 text-gray-300 group-hover:text-white transition-colors" strokeWidth={1.5} />
                                </div>
                                <span className="text-lg text-gray-400 group-hover:text-gray-200 transition-colors font-light max-w-[200px]">
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </FadeInUp>
            </div>

            {/* Scrolling Image Marquee */}
            <div className="w-full relative">
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#111111] to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#111111] to-transparent z-10 pointer-events-none" />

                <div className="flex w-full overflow-hidden">
                    <motion.div
                        className="flex gap-6 md:gap-8 flex-nowrap"
                        animate={{ x: "-50%" }}
                        transition={{
                            repeat: Infinity,
                            ease: "linear",
                            duration: 30
                        }}
                        style={{ width: "max-content" }}
                    >
                        {/* Duplicate images 3 times to ensure smooth infinite scroll */}
                        {[...images, ...images, ...images].map((src, index) => (
                            <div
                                key={index}
                                className="relative min-w-[300px] md:min-w-[450px] aspect-[4/3] rounded-[32px] overflow-hidden grayscale-[20%] hover:grayscale-0 transition-all duration-500 hover:scale-[1.02]"
                            >
                                <img
                                    src={src}
                                    alt={`Interior Design ${index}`}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/10 hover:bg-transparent transition-colors duration-300" />
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    )
}

export default DesignPhilosophySection
