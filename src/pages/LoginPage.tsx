import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2, Dog, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import LoginSplashScreen from "@/components/auth/LoginSplashScreen";

const loginSchema = z.object({
  email: z.string().email("Ingresa un correo válido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCorporate, setIsCorporate] = useState(() =>
    document.documentElement.classList.contains("theme-corporate")
  );

  const toggleTheme = () => {
    const next = !isCorporate;
    setIsCorporate(next);
    if (next) {
      document.documentElement.classList.add("theme-corporate");
    } else {
      document.documentElement.classList.remove("theme-corporate");
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      // Mock auth — replace with real auth logic when backend is connected
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (data.email && data.password) {
        setIsLoading(false);
        setShowSplash(true);
      }
    } catch {
      setIsLoading(false);
      setAuthError("Error al iniciar sesión");
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {showSplash ? (
          <LoginSplashScreen
            key="splash"
            isCorporate={isCorporate}
            onComplete={() => navigate("/")}
          />
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center relative overflow-hidden"
            style={{ background: "var(--login-bg-gradient)" }}
          >
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                className="absolute w-[500px] h-[500px] rounded-full blur-[120px] opacity-30"
                style={{ background: `hsl(var(--primary))`, top: "-10%", left: "-10%" }}
                animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-20"
                style={{ background: `hsl(var(--secondary))`, bottom: "-10%", right: "-10%" }}
                animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>

            {/* Theme toggle */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="absolute top-6 right-6 flex items-center gap-3 z-10"
            >
              <span
                className="text-sm font-semibold"
                style={{ color: `hsl(var(--login-text))` }}
              >
                {isCorporate ? "Entaltek" : "Perromies"}
              </span>
              <Switch checked={isCorporate} onCheckedChange={toggleTheme} />
            </motion.div>

            {/* Glass card */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="relative z-10 w-full max-w-md mx-4 p-8 rounded-3xl backdrop-blur-xl"
              style={{
                background: "var(--login-glass-bg)",
                border: "var(--login-glass-border)",
                boxShadow: "var(--login-glass-shadow)",
              }}
            >
              {/* Logo */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
                  style={{ background: `hsl(var(--primary) / 0.2)` }}
                >
                  <Dog
                    className="w-10 h-10"
                    style={{ color: `hsl(var(--primary))` }}
                  />
                </motion.div>
                <h1
                  className={`text-2xl font-bold tracking-wider ${isCorporate ? "font-corporate" : "font-display"}`}
                  style={{ color: `hsl(var(--login-text))` }}
                >
                  {isCorporate ? "ENTALTEK SABUESO" : "Perromies"}
                </h1>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email */}
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    style={{ color: `hsl(var(--login-text))` }}
                  >
                    Correo electrónico
                  </Label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                      style={{ color: `hsl(var(--login-text))` }}
                    />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@correo.com"
                      className="pl-10"
                      style={{
                        background: "var(--login-input-bg)",
                        border: `1px solid var(--login-input-border)`,
                        color: `hsl(var(--login-text))`,
                      }}
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    style={{ color: `hsl(var(--login-text))` }}
                  >
                    Contraseña
                  </Label>
                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                      style={{ color: `hsl(var(--login-text))` }}
                    />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••"
                      className="pl-10 pr-10"
                      style={{
                        background: "var(--login-input-bg)",
                        border: `1px solid var(--login-input-border)`,
                        color: `hsl(var(--login-text))`,
                      }}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 hover:opacity-70 transition-opacity"
                      style={{ color: `hsl(var(--login-text))` }}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password.message}</p>
                  )}
                </div>

                {/* Error message */}
                {authError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-destructive text-center"
                  >
                    {authError}
                  </motion.p>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={!isValid || isLoading}
                  className="w-full h-12 text-base font-bold rounded-xl"
                  variant="gradient"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Entrar"
                  )}
                </Button>
              </form>

              <p className="text-center text-sm mt-5" style={{ color: `hsl(var(--login-text))` }}>
                ¿No tienes cuenta?{" "}
                <Link to="/register" className="font-semibold underline" style={{ color: `hsl(var(--primary))` }}>
                  Crear cuenta
                </Link>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
