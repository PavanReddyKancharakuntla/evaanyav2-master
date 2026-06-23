import { Button } from '../UI/Button';
import { FadeInUp } from '../UI/FadeInUp';
import { Link } from 'react-router-dom';

const HeroSection = () => {
    return (
        <section className="relative min-h-[100vh] w-full overflow-hidden">
            {/* Background Image & Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/landingPage/heroBGImage.avif"
                    alt="Luxury Interior Background"
                    className="w-full h-full object-cover"
                />
                {/* <div className="absolute inset-0 bg-black/40" /> */}
            </div>

            {/* Content */}
            <div className="absolute px-6 z-10 bottom-40 left-4 md:left-auto md:right-28 max-w-2xl flex flex-col gap-4">
                <FadeInUp delay={0.3}>
                    <h1 className="font-sans text-[42px] leading-[1.1] text-white text-left md:text-right font-bold">
                        Interiors don't have<br />
                        <span>to be overwhelming!</span>
                    </h1>
                </FadeInUp>

                <FadeInUp delay={0.4}>
                    <div className="flex items-center gap-2 text-lg font-medium text-white/90 text-left md:text-right">
                        <span>Tell us about your home, pick what you like, and watch your interiors come together beautifully, confidently, and without the usual stress.</span>
                    </div>
                </FadeInUp>

                <FadeInUp delay={0.5}>
                    <div className="flex flex-wrap gap-4 pt-4 justify-start md:justify-end">
                        <Link to="/builder/homeType">
                            <Button size="lg" className="!bg-white !text-black hover:!bg-gray-100 !border-none">Start Building</Button>
                        </Link>
                        <Button
                            variant="outline"
                            size="lg"
                            className="!text-white !border-white hover:!bg-white/10 hover:!text-white"
                            onClick={() => {
                                const phone = "+918977744602";
                                const message = encodeURIComponent(
                                    "Hi Evaanya Interiors! I just visited your website and I'm interested in transforming my home interiors. I'd like to know more about your process and services."
                                );
                                window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
                            }}
                        >
                            Get in touch
                        </Button>
                    </div>
                </FadeInUp>
            </div>

        </section>
    )
}

export default HeroSection