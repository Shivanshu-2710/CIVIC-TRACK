import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import ActivityPanel from "./ActivityPanel";
import Balatro from "./Balatro";

export default function Hero() {
  return (
    <section className="hero" id="about">
      <div className="hero-copy">
        <motion.div
          className="hero-label"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="label-dot" />
          A better way to improve your neighbourhood
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
        >
          Your city.
          <br />
          Your voice.
          <br />
          <span>Real change.</span>
        </motion.h1>

        <motion.p
          className="hero-description"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Report civic problems, follow every update, and help make public
          spaces better. Change begins when someone speaks up.
        </motion.p>

        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
        >
          <a className="button button-green" href="/register">
            Report an issue <ArrowRight size={17} />
          </a>
          <a className="text-link" href="#how-it-works">
            See how it works <ArrowUpRight size={16} />
          </a>
        </motion.div>

        <motion.div
          className="hero-trust"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <span><ShieldCheck size={16} /> Transparent tracking</span>
          <span><CheckCircle2 size={16} /> Community focused</span>
        </motion.div>
      </div>

      <div className="hero-visual">
        <div className="visual-caption">
          <span>01 / COMMUNITY ACTIVITY</span>
          <span>DELHI, INDIA</span>
        </div>
        <ActivityPanel />
        <div className="visual-footnote">
          <span className="footnote-line" />
          Small reports. Meaningful improvements.
        </div>
      </div>
      <div className="hero-background" aria-hidden="true">
  <Balatro
    color1="#789B78"
    color2="#315C48"
    color3="#101D18"
    contrast={3.5}
    lighting={0.4}
    swirl={0.25}
    speed={0.35}
    rotationSpeed={0.1}
    scale={1}
    detail={5}
    pixelSize={1.5}
    mouseInteraction
    mouseStrength={0.7}
    clickSwirl={false}
    intro
    lightMode={false}
    maxDevicePixelRatio={1.5}
  />
</div>
    </section>
  );
}