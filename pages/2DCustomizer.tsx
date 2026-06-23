import React from "react";

export const Image2DCustomizer = () => {
    return (
        <div className="relative w-full min-h-screen overflow-hidden">

            <LayeredImage
                src="/2d/Background.png"
                config={{
                    z: 0,
                    fullScreen: true
                }}
            />

            <LayeredImage
                src="/2d/TV Unit.png"
                config={{
                    y: -22,
                    z: 2
                }}
            />

            <LayeredImage
                src="/2d/Ledge.png"
                config={{
                    x: 0,
                    y: -20,
                    z: 2
                }}
            />

            <LayeredImage
                src="/2d/Wall Panel.png"
                config={{
                    x: 0,
                    y: -22,
                    z: 1
                }}
            />

            <LayeredImage
                src="/2d/TV Unit-WithShadow.png"
                config={{
                    x: 0,
                    y: -22,
                    z: 1
                }}
            />

        </div>
    );
};


// Config object type
type LayerConfig = {
    x?: number;           // default: 0
    y?: number;           // default: 0
    z?: number;           // required for stacking
    fullScreen?: boolean; // for background usage
    // future extensible props:
    // scale?: number;
    // rotate?: number;
    // opacity?: number;
};

type LayerProps = {
    src: string;
    config: LayerConfig;
    alt?: string;
};

// Reusable component
const LayeredImage: React.FC<LayerProps> = ({
    src,
    alt = "",
    config
}) => {
    const {
        x = 0,
        y = 0,
        z = 1,
        fullScreen = false
    } = config;

    return (
        <img
            src={src}
            alt={alt}
            className={`
        absolute
        pointer-events-none
        ${fullScreen ? "inset-0 w-full h-full object-cover" : "object-contain"}
      `}
            style={{
                transform: `translate(${x}px, ${y}px)`,
                zIndex: z
            }}
        />
    );
};
