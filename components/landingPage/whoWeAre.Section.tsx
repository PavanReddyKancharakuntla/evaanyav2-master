import React from 'react'
import { FadeInUp } from '../UI/FadeInUp'
import { Button } from '../UI/Button'

const WhoWeAreSection = () => {
    return (
        <section className="relative py-32 bg-[#111111] text-white top-0">
            <div className="container mx-auto px-20">
                <FadeInUp duration={1.2} amount={0.3}>
                    <div className="grid md:grid-cols-2 gap-12 items-start">
                        {/* Left Title */}
                        <div>
                            <h2 className="font-sans text-4xl font-bold tracking-tight">
                                Who we are
                            </h2>
                        </div>

                        {/* Right Content */}
                        <div className="space-y-8">
                            <p className="text-gray-300 text-xl font-bold leading-[1.3]">
                                We provide pre-visualized designs to approved layouts with accurate measurements from day one. No guesswork. No mid-project surprises. Just faster execution, transparent pricing, and a home that's ready when you are.
                            </p>


                        </div>
                    </div>
                </FadeInUp>
            </div>
        </section>
    )
}

export default WhoWeAreSection