import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Wallet2, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { apiErrorMessage } from "../lib/api";
import { AuthBackground } from "../components/auth/AuthBackground";
import { containerVariants, itemVariants, shakeAnimation } from "../components/auth/authAnimations";
import { Shimmer } from "../components/auth/Shimmer";
import { TiltCard } from "../components/auth/TiltCard";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    else if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    else if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }else if (password.length > 20) {
      setError("Password must be less than 20 characters");
      return;
    }
    setIsSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-brand-50/60 to-surface px-4 dark:from-neutral-900 dark:to-surface-dark">
      <AuthBackground />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-sm"
      >
        <div className="mb-6 flex flex-col items-center gap-2">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            className="relative overflow-hidden rounded-2xl bg-brand-600 p-3 text-white shadow-lg shadow-brand-600/30"
          >
            <Wallet2 size={24} />
            <Shimmer interval={2.5} />
          </motion.div>
          <motion.h1 variants={itemVariants} className="text-xl font-semibold tracking-tight">
            Create your account
          </motion.h1>
          <motion.p variants={itemVariants} className="text-sm text-neutral-500">
            Start tracking income and expenses in minutes
          </motion.p>
        </div>

        <motion.div variants={itemVariants}>
          <TiltCard>
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                  label="Name"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.p
                      key={error}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, ...shakeAnimation }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-red-500"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
                <Button type="submit" isLoading={isSubmitting} className="relative mt-1 w-full overflow-hidden">
                  <UserPlus size={16} />
                  Create account
                  {!isSubmitting && <Shimmer interval={3.5} />}
                </Button>
              </form>
            </Card>
          </TiltCard>
        </motion.div>

        <motion.p variants={itemVariants} className="mt-5 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Sign in
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
}
