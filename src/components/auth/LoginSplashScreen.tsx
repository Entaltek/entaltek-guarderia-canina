import { useEffect } from "react";
import { motion } from "framer-motion";
import { Dog } from "lucide-react";

interface LoginSplashScreenProps {
  onComplete: () => void;
  isCorporate: boolean;
}

export default function LoginSplashScreen({ onComplete, isCorporate }: LoginSplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: isCorporate
        ? "linear-gradient(135deg, #013762 0%, #0179B1 50%, #47DAD6 100%)"
        : "linear-gradient(135deg, hsl(38 85% 95%) 0%, hsl(35 85% 58%) 50%, hsl(352 100% 59%) 100%)"
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          className="mb-6 flex justify-center"
        >
          <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Dog className="w-12 h-12 text-white" strokeWidth={1.5} />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className={`text-4xl md:text-6xl font-bold text-white tracking-wider ${isCorporate ? 'font-corporate' : 'font-display'}`}
        >
          {isCorporate ? "ENTALTEK" : "PERROMIES"}
        </motion.h1>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className={`text-2xl md:text-4xl font-bold text-white/80 tracking-wider mt-2 ${isCorporate ? 'font-corporate' : 'font-display'}`}
        >
          {isCorporate ? "SABUESO" : "Guardería Canina"}
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8, duration: 1.5 }}
          className="mt-8 h-1 w-48 mx-auto rounded-full bg-white/40 overflow-hidden"
        >
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="h-full w-1/2 bg-white rounded-full"
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
