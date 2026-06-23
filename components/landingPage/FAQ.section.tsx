import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { FadeInUp } from '../UI/FadeInUp';

const faqData = [
    {
        question: "How is Evaanya different from regular interior firms?",
        answer: "Evaanya brings transparency and efficiency to the forefront. Unlike traditional firms, we provide upfront clarity on pricing, materials, and timelines. Our tech-driven approach ensures no surprises, just improved execution and beautiful interiors."
    },
    {
        question: "Can I customise the designs?",
        answer: "Absolutely! formatting While we offer curated templates to get you started, every aspect can be tailored to your preference. from layouts and materials to finishes and fixtures, we ensure the final result reflects your unique style."
    },
    {
        question: "How transparent is the pricing?",
        answer: "100% transparent. The price you see is the price you pay. We provide a detailed itemized breakdown before you book, so there are no hidden costs or last-minute escalations."
    },
    {
        question: "How long does it take to complete the interiors?",
        answer: "We value your time. We commit to deliver within 50 working days. This is not an estimate, and it is tracked against a clear SLA from day one. In case of delays beyond the committed timeline, rental compensation is included as part of the agreement, so the risk does not fall on the homeowner."
    },
    {
        question: "Is Evaanya suitable for different budgets?",
        answer: "Yes, we cater to a wide range of budgets. Our diverse packages and customization options allow you to choose high-quality interiors that fit your financial plan without sacrificing aesthetics."
    }
];

const FAQSection = () => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    const toggleFAQ = (index: number) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    return (
        <section id="faqs" className="relative py-24 bg-[#111111] overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                {/* Header */}
                <div className="text-center mb-16">
                    <FadeInUp>

                        <h2 className="text-4xl md:text-5xl font-medium text-white mb-6 leading-tight">
                            We’ve Got the Answers <br /> You’re Looking For
                        </h2>
                        <p className="text-gray-400 text-lg">
                            Quick answers to your questions.
                        </p>
                    </FadeInUp>
                </div>

                {/* FAQ List */}
                <div className="max-w-3xl mx-auto space-y-4 relative">
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
                        <div className="absolute top-[20%] left-[20%] w-[500px] h-[500px] bg-orange-900/10 rounded-full blur-[100px]" />
                        <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] bg-orange-800/5 rounded-full blur-[80px]" />
                    </div>
                    {faqData.map((item, index) => (
                        <div key={index}>
                            <FadeInUp delay={index * 0.1}>
                                <div
                                    className={`group rounded-xl border transition-all duration-300 overflow-hidden ${activeIndex === index
                                        ? 'bg-[#1c1c1c] border-gray-800'
                                        : 'bg-[#161616] border-gray-800 hover:bg-[#1a1a1a]'
                                        }`}
                                >
                                    <button
                                        onClick={() => toggleFAQ(index)}
                                        className="w-full flex items-center justify-between p-6 text-left"
                                    >
                                        <span className={`text-lg transition-colors ${activeIndex === index ? 'text-white font-medium' : 'text-gray-200'}`}>
                                            {item.question}
                                        </span>
                                        <ChevronDown
                                            className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${activeIndex === index ? 'rotate-180' : ''
                                                }`}
                                        />
                                    </button>

                                    <AnimatePresence>
                                        {activeIndex === index && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                            >
                                                <div className="px-6 pb-6 text-gray-400 leading-relaxed font-light border-t border-gray-800/50 pt-4">
                                                    {item.answer}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </FadeInUp>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default FAQSection