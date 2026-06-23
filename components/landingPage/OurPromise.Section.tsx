import React from 'react'
import { FadeInUp } from '../UI/FadeInUp'

const features = [
    {
        icon: <img src="/landingPage/shield-check.svg" alt="user-circle-gear" className="w-7 h-7 text-white" />,
        title: "10-year Warranty¹",
        description: "What's covered is clearly defined upfront, so you know exactly what's protected and for how long."
    },
    {
        icon: <img src="/landingPage/lightning.svg" alt="lightning" className="w-7 h-7 text-white" />,
        title: "50-Day Delivery",
        description: "A guaranteed 50 working day delivery, tracked through a clear SLA from day one, with rental compensation included in case of delays."
    },
    {
        icon: <img src="/landingPage/user-circle-gear.svg" alt="user-circle-gear" className="w-7 h-7 text-white" />,
        title: "Dedicated Manager",
        description: "Each project has a single point of contact overseeing every detail your project."
    },
    {
        icon: <img src="/landingPage/cube-transparent.svg" alt="user-circle-gear" className="w-7 h-7 text-white" />,
        title: "Full Item Disclosure",
        description: "Every material is listed item by item, including brand, specification, and finish."
    },
    {
        icon: <img src="/landingPage/swap.svg" alt="user-circle-gear" className="w-7 h-7 text-white" />,
        title: "No Material Swaps",
        description: "Once the design is locked, materials are frozen, unless you approve."
    },
    {
        icon: <img src="/landingPage/calculator.svg" alt="user-circle-gear" className="w-7 h-7 text-white" />,
        title: "Full Budget Clarity",
        description: "Your final price is visible before you begin and updates live as you customise."
    }
]

const OurPromiseSection = () => {
    return (
        <section className="bg-[#111111] py-24 text-white relative">
            <div className="container mx-auto px-6 md:px-20">

                {/* Header */}
                <div className="flex justify-center mb-16">
                    <FadeInUp>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-tight">
                            Our Promise
                        </h2>
                    </FadeInUp>
                </div>

                {/* Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <div key={index} className="h-full">
                            <FadeInUp delay={index * 0.1} className="h-full">
                                <div className="group relative bg-[#0a0a0a] rounded-xl p-8 border border-gray-800/50 overflow-hidden h-full">
                                    {/* Gradient Glow Effect */}
                                    <div className="absolute -bottom-5 -right-10 w-1/2 h-1/2 bg-gradient-to-tl from-orange-500/30 to-transparent blur-2xl opacity-90 transition-opacity duration-500 pointer-events-none" />

                                    <div className="relative z-10 flex flex-col h-full">
                                        <div className="mb-6 flex items-center gap-3">
                                            {feature.icon}
                                            <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                                        </div>
                                        <p className="text-gray-400 leading-relaxed text-sm">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </FadeInUp>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default OurPromiseSection
