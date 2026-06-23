import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../UI/Button'
import { FadeInUp } from '../UI/FadeInUp'

const CTASection = () => {
    return (
        <section className="bg-[#111111] py-24 px-6">
            <div className="container mx-auto">
                <FadeInUp>
                    <div className="relative w-full max-w-5xl mx-auto rounded-[40px] overflow-hidden bg-[#0a0a0a] border border-gray-800/50 min-h-[400px] flex flex-col items-center justify-center text-center p-10">

                        {/* Background Gradient Effects */}
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute -top-32 -left-32 w-[300px] h-[300px] bg-orange-500/20 blur-2xl rounded-full" />
                            <div className="absolute -bottom-32 -right-32 w-[300px] h-[300px] bg-orange-600/20 blur-2xl rounded-full" />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/70" />
                        </div>


                        {/* Content */}
                        <div className="relative z-10 space-y-8">
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
                                Build your home <br />
                                today
                            </h2>

                            <p className="text-gray-400 text-lg md:text-xl font-light">
                                Transform your space with our custom interiors.
                            </p>

                            <Link to="/builder/homeType" >
                                <Button
                                    variant="outline"
                                    className=" !rounded-full px-7 py-4 text-base !border-gray-600 !text-white hover:!bg-white hover:!text-black hover:!border-white transition-all duration-300 mt-7"
                                >
                                    Find my home
                                </Button>
                            </Link>
                        </div>
                    </div>
                </FadeInUp>
            </div>
        </section>
    )
}

export default CTASection
