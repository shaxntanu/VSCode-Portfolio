import { useCallback, useEffect, useState } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import type { Engine } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";

const particlesInit = async (engine: Engine) => {
  await loadSlim(engine);
};

const ParticlesBackground = () => {
  const [isLiteMode, setIsLiteMode] = useState(true);

  useEffect(() => {
    const updateLiteMode = () => {
      const savedLiteMode = localStorage.getItem('liteMode');
      setIsLiteMode(savedLiteMode === null ? true : savedLiteMode === 'true');
    };

    updateLiteMode();
    window.addEventListener('liteModeChanged', updateLiteMode);
    return () => window.removeEventListener('liteModeChanged', updateLiteMode);
  }, []);

  const particlesLoaded = useCallback(async (container: any) => {
    console.log("Particles container loaded", container);
  }, []);

  return (
    <ParticlesProvider init={particlesInit}>
      <Particles
        id="tsparticles"
        particlesLoaded={particlesLoaded}
        options={{
          background: {
            color: {
              value: "transparent",
            },
          },
          fpsLimit: 60,
          interactivity: {
            events: {
              onClick: {
                enable: false,
              },
              onHover: {
                enable: false,
              },
              resize: true,
            },
          },
          particles: {
            color: {
              value: ["#03e9f4", "#d903f4"],
            },
            links: {
              color: "#03e9f4",
              distance: 150,
              enable: true,
              opacity: 0.2,
              width: 1,
            },
            move: {
              direction: "none",
              enable: !isLiteMode, // Disable movement in lite mode
              outModes: {
                default: "bounce",
              },
              random: false,
              speed: 1,
              straight: false,
            },
            number: {
              density: {
                enable: true,
              },
              value: 80,
            },
            opacity: {
              value: 0.3,
            },
            shape: {
              type: "circle",
            },
            size: {
              value: { min: 1, max: 3 },
            },
          },
          detectRetina: true,
        }}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          zIndex: 0,
          pointerEvents: "none",
        }}
      />
    </ParticlesProvider>
  );
};

export default ParticlesBackground;
