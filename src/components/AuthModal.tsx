import { useState } from "react";
import { X, Mail, Lock, User, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail, 
  updateProfile,
  AuthError
} from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

type AuthView = "login" | "signup" | "recovery";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal = ({ isOpen, onClose }: AuthModalProps) => {
  const [view, setView] = useState<AuthView>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleClose = () => {
    onClose();
    // Reset view after animation
    setTimeout(() => setView("login"), 200);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden bg-card border-border">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-8 text-center relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5Yjg3ZjUiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          <DialogHeader className="relative">
            <DialogTitle className="font-serif text-2xl text-foreground">
              {view === "login" && "Bem-vinda de volta!"}
              {view === "signup" && "Crie sua conta"}
              {view === "recovery" && "Recuperar senha"}
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-2">
              {view === "login" && "Entre para acessar seus favoritos e pedidos"}
              {view === "signup" && "Junte-se à comunidade Lojinha da Bella"}
              {view === "recovery" && "Enviaremos um link para redefinir sua senha"}
            </p>
          </DialogHeader>
        </div>

        {/* Form Content */}
        <div className="px-6 py-6">
          {view === "login" && (
            <LoginForm
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              onForgotPassword={() => setView("recovery")}
              onSignup={() => setView("signup")}
              onSuccess={handleClose}
            />
          )}
          
          {view === "signup" && (
            <SignupForm
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              onLogin={() => setView("login")}
              onSuccess={handleClose}
            />
          )}
          
          {view === "recovery" && (
            <RecoveryForm onBack={() => setView("login")} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface LoginFormProps {
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  onForgotPassword: () => void;
  onSignup: () => void;
  onSuccess: () => void;
}

const LoginForm = ({ showPassword, setShowPassword, onForgotPassword, onSignup, onSuccess }: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Login realizado com sucesso!",
        description: "Bem-vinda de volta.",
      });
      onSuccess();
    } catch (error) {
      console.error(error);
      const authError = error as AuthError;
      let errorMessage = "Ocorreu um erro ao fazer login.";
      
      if (authError.code === 'auth/invalid-credential' || authError.code === 'auth/user-not-found' || authError.code === 'auth/wrong-password') {
        errorMessage = "Email ou senha incorretos.";
      } else if (authError.code === 'auth/too-many-requests') {
        errorMessage = "Muitas tentativas falhas. Tente novamente mais tarde.";
      }

      toast({
        variant: "destructive",
        title: "Erro no login",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleLogin}>
      {/* Email Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">E-mail</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="email"
            placeholder="seu@email.com"
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Senha</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            className="w-full h-11 pl-10 pr-12 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            disabled={isLoading}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Forgot Password Link */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm text-primary hover:text-primary/80 transition-colors"
          disabled={isLoading}
        >
          Esqueceu sua senha?
        </button>
      </div>

      {/* Submit Button */}
      <Button type="submit" className="w-full h-11" variant="default" disabled={isLoading}>
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
      </Button>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">ou</span>
        </div>
      </div>

      {/* Signup Link */}
      <p className="text-center text-sm text-muted-foreground">
        Não tem uma conta?{" "}
        <button
          type="button"
          onClick={onSignup}
          className="text-primary font-medium hover:text-primary/80 transition-colors"
          disabled={isLoading}
        >
          Cadastre-se
        </button>
      </p>
    </form>
  );
};

interface SignupFormProps {
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
  onLogin: () => void;
  onSuccess: () => void;
}

const SignupForm = ({ showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword, onLogin, onSuccess }: SignupFormProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Senhas não conferem",
        description: "Por favor, verifique se as senhas são iguais.",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        variant: "destructive",
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres.",
      });
      return;
    }

    setIsLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with name
      await updateProfile(userCredential.user, {
        displayName: name
      });

      // Create user document in Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name: name,
        email: email,
        role: "customer",
        createdAt: serverTimestamp()
      });

      toast({
        title: "Conta criada com sucesso!",
        description: "Bem-vinda à Lojinha da Bella.",
      });
      onSuccess();
    } catch (error) {
      console.error(error);
      const authError = error as AuthError;
      let errorMessage = "Ocorreu um erro ao criar a conta.";
      
      if (authError.code === 'auth/email-already-in-use') {
        errorMessage = "Este email já está em uso.";
      } else if (authError.code === 'auth/invalid-email') {
        errorMessage = "Email inválido.";
      }

      toast({
        variant: "destructive",
        title: "Erro no cadastro",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSignup}>
      {/* Name Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Nome</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Seu nome"
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Email Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">E-mail</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="email"
            placeholder="seu@email.com"
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Senha</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Mínimo 6 caracteres"
            className="w-full h-11 pl-10 pr-12 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            disabled={isLoading}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Confirm Password Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Confirmar senha</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Digite a senha novamente"
            className="w-full h-11 pl-10 pr-12 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            disabled={isLoading}
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <Button type="submit" className="w-full h-11" variant="default" disabled={isLoading}>
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Criar conta"}
      </Button>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">ou</span>
        </div>
      </div>

      {/* Login Link */}
      <p className="text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <button
          type="button"
          onClick={onLogin}
          className="text-primary font-medium hover:text-primary/80 transition-colors"
          disabled={isLoading}
        >
          Entrar
        </button>
      </p>
    </form>
  );
};

interface RecoveryFormProps {
  onBack: () => void;
}

const RecoveryForm = ({ onBack }: RecoveryFormProps) => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      const authError = error as AuthError;
      let errorMessage = "Erro ao enviar email.";
      
      if (authError.code === 'auth/user-not-found') {
        errorMessage = "Email não cadastrado.";
      } else if (authError.code === 'auth/invalid-email') {
        errorMessage = "Email inválido.";
      }

      toast({
        variant: "destructive",
        title: "Erro",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Mail className="h-8 w-8 text-primary" />
        </div>
        <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
          E-mail enviado!
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
        </p>
        <Button
          type="button"
          variant="outline"
          className="w-full h-11"
          onClick={onBack}
        >
          Voltar para login
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleRecovery}>
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
        disabled={isLoading}
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para login
      </button>

      {/* Email Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">E-mail</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="email"
            placeholder="seu@email.com"
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button type="submit" className="w-full h-11" variant="default" disabled={isLoading}>
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar link de recuperação"}
      </Button>
    </form>
  );
};

export default AuthModal;
