import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Dog,
  Phone,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

const registerSchema = z.object({
  firstName: z.string().min(2, "Mínimo 2 caracteres"),
  lastNamePaterno: z.string().min(2, "Requerido"),
  lastNameMaterno: z.string().optional(),
  email: z.string().email("Correo inválido"),
  phone: z.string().min(10, "Mínimo 10 dígitos"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Debes aceptar los términos" }),
  }),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      firstName: "",
      lastNamePaterno: "",
      lastNameMaterno: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const password = watch("password") || "";
  const hasMinLength = password.length >= 8;
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      toast.success("Cuenta creada exitosamente");
      navigate("/login");
    } catch {
      toast.error("Error al crear cuenta");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    background: "var(--login-input-bg)",
    border: "1px solid var(--login-input-border)",
    color: `hsl(var(--login-text))`,
  };

  const textColor = { color: `hsl(var(--login-text))` };

  const PasswordCheck = ({
    ok,
    label,
  }: {
    ok: boolean;
    label: string;
  }) => (
    <div className="flex items-center gap-1.5 text-xs" style={textColor}>
      {ok ? (
        <Check className="w-3 h-3 text-success" />
      ) : (
        <X className="w-3 h-3 text-destructive opacity-50" />
      )}
      <span className={ok ? "opacity-70" : "opacity-40"}>{label}</span>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center relative overflow-hidden py-8"
      style={{ background: "var(--login-bg-gradient)" }}
    >
      {/* BG orbs */}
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
      <div className="absolute top-6 right-6 flex items-center gap-3 z-10">
        <span className="text-sm font-semibold" style={textColor}>
          {isCorporate ? "Entaltek" : "Perromies"}
        </span>
        <Switch checked={isCorporate} onCheckedChange={toggleTheme} />
      </div>

      {/* Glass card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="relative z-10 w-full max-w-lg mx-4 p-8 rounded-3xl backdrop-blur-xl"
        style={{
          background: "var(--login-glass-bg)",
          border: "var(--login-glass-border)",
          boxShadow: "var(--login-glass-shadow)",
        }}
      >
        {/* Logo */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-3"
            style={{ background: `hsl(var(--primary) / 0.2)` }}
          >
            <Dog className="w-8 h-8" style={{ color: `hsl(var(--primary))` }} />
          </motion.div>
          <h1
            className={`text-xl font-bold tracking-wider ${isCorporate ? "font-corporate" : "font-display"}`}
            style={textColor}
          >
            Crear cuenta
          </h1>
          <p className="text-sm mt-1 opacity-60" style={textColor}>
            {isCorporate ? "Entaltek Business Suite" : "Perromies Guardería"}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* First name */}
          <div className="space-y-1.5">
            <Label style={textColor}>Nombre(s) *</Label>
            <div className="relative">
              <User
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                style={textColor}
              />
              <Input
                placeholder="Ej. María Isabel"
                className="pl-10"
                style={inputStyle}
                {...register("firstName")}
              />
            </div>
            {errors.firstName && (
              <p className="text-xs text-destructive">{errors.firstName.message}</p>
            )}
          </div>

          {/* Last names */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label style={textColor}>Apellido paterno *</Label>
              <Input placeholder="Pérez" style={inputStyle} {...register("lastNamePaterno")} />
              {errors.lastNamePaterno && (
                <p className="text-xs text-destructive">{errors.lastNamePaterno.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label style={textColor}>Apellido materno</Label>
              <Input placeholder="López" style={inputStyle} {...register("lastNameMaterno")} />
            </div>
          </div>

          {/* Email + Phone */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label style={textColor}>Correo *</Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                  style={textColor}
                />
                <Input
                  type="email"
                  placeholder="tu@correo.com"
                  className="pl-10"
                  style={inputStyle}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label style={textColor}>Teléfono *</Label>
              <div className="relative">
                <Phone
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                  style={textColor}
                />
                <Input
                  placeholder="5512345678"
                  className="pl-10"
                  style={inputStyle}
                  {...register("phone")}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <Label style={textColor}>Contraseña *</Label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50"
                style={textColor}
              />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="pl-10 pr-10"
                style={inputStyle}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 hover:opacity-70 transition-opacity"
                style={textColor}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex gap-4 mt-1">
              <PasswordCheck ok={hasMinLength} label="Mínimo 8 caracteres" />
              <PasswordCheck ok={hasDigit} label="Al menos un dígito" />
              <PasswordCheck ok={hasSpecial} label="Un carácter especial" />
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="terms"
              onCheckedChange={(checked) =>
                setValue("acceptTerms", checked === true ? true : (undefined as any), {
                  shouldValidate: true,
                })
              }
            />
            <label htmlFor="terms" className="text-sm cursor-pointer" style={textColor}>
              Acepto los{" "}
              <span className="underline" style={{ color: `hsl(var(--primary))` }}>
                términos y condiciones
              </span>
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="text-xs text-destructive">{errors.acceptTerms.message}</p>
          )}

          <Button
            type="submit"
            disabled={!isValid || isLoading}
            className="w-full h-12 text-base font-bold rounded-xl"
            variant="gradient"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Crear cuenta"}
          </Button>
        </form>

        <p className="text-center text-sm mt-5" style={textColor}>
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="font-semibold underline"
            style={{ color: `hsl(var(--primary))` }}
          >
            Inicia sesión
          </Link>
        </p>
      </motion.div>
    </motion.div>
  );
}
