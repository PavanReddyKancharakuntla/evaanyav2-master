import React from 'react'
import { InfiniteSlider } from '../UI/InfiniteSlider'

const brands = [
    { name: 'Centuary Lam', src: '/landingPage/infiniteSlider/Centuary-Lam.png', size: 'h-10' },
    { name: 'Century Ply', src: '/landingPage/infiniteSlider/Century-Ply.png', size: 'h-10' },
    { name: 'Greenlam', src: '/landingPage/infiniteSlider/Greenlam.png', size: 'h-10' },
    { name: 'Greenply', src: '/landingPage/infiniteSlider/Greenply.png', size: 'h-10' },
    { name: 'Hettich', src: '/landingPage/infiniteSlider/Hettich.png', size: 'h-10' },
    { name: 'Ketone', src: '/landingPage/infiniteSlider/Ketone.png', size: 'h-10' },
    { name: 'Merino', src: '/landingPage/infiniteSlider/Merino.png', size: 'h-10' },
    { name: 'Tesa', src: '/landingPage/infiniteSlider/Tesa.png', size: 'h-6' },
    { name: 'Virgo', src: '/landingPage/infiniteSlider/Virgo.png', size: 'h-6' },
]

const BrandsSection = () => {
    return (
        <section className="bg-[#111111] pt-28 py-20">
            <div className="container mx-auto px-6 mb-10 text-center">
                <p className="text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-tight">Brands we build with</p>
            </div>

            <div className="h-24 w-full md:w-1/2 mx-auto relative">
                <InfiniteSlider itemGap="px-12" duration={30}>
                    {brands.map((brand, i) => (
                        <div key={i} className="h-full flex items-center justify-center min-w-[90px]">
                            <img
                                src={brand.src}
                                alt={brand.name}
                                className={`${brand.size} w-auto object-contain opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300`}
                            />
                        </div>
                    ))}
                </InfiniteSlider>
            </div>
        </section>
    )
}

export default BrandsSection
