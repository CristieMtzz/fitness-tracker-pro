import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, KeyRound, ArrowLeft, Mail } from "lucide-react";

export default function ForgotPassword() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const requestResetMutation = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: () => {
      setEmailSent(true);
      toast.success("¡Email enviado!");
      setIsLoading(false);
    },
    onError: (error) => {
      toast.error(error.message || "Error al enviar el email");
      setIsLoading(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    requestResetMutation.mutate({ email });
  };

  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05),transparent_50%)]" />
        
        <Card className="w-full max-w-md relative bg-black border-[#D4AF37]/20 shadow-2xl shadow-[#D4AF37]/10">
          <CardHeader className="space-y-4 text-center pb-8">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
              <Mail className="w-8 h-8 text-black" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-serif text-[#D4AF37] tracking-wide">
                REVISA TU EMAIL
              </CardTitle>
              <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <p className="text-gray-300">
                Hemos enviado un enlace de recuperación a:
              </p>
              <p className="text-[#D4AF37] font-semibold text-lg">
                {email}
              </p>
              <p className="text-gray-400 text-sm">
                El enlace es válido por 15 minutos. Revisa tu bandeja de entrada y spam.
              </p>
            </div>
            
            <Button
              onClick={() => setLocation("/login")}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8941F] hover:from-[#B8941F] hover:to-[#9A7A1A] text-black font-semibold h-12 text-base tracking-wide transition-all duration-300"
            >
              VOLVER AL LOGIN
            </Button>
            
            <button
              onClick={() => setEmailSent(false)}
              className="w-full text-sm text-[#D4AF37] hover:text-[#B8941F] transition-colors"
            >
              ¿No recibiste el email? Intentar de nuevo
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05),transparent_50%)]" />
      
      <Card className="w-full max-w-md relative bg-black border-[#D4AF37]/20 shadow-2xl shadow-[#D4AF37]/10">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
            <KeyRound className="w-8 h-8 text-black" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-serif text-[#D4AF37] tracking-wide">
              RECUPERAR CONTRASEÑA
            </CardTitle>
            <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            <CardDescription className="text-gray-400">
              Ingresa tu email para recibir un enlace de recuperación
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-black/50 border-[#D4AF37]/30 text-white placeholder:text-gray-600 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20"
              />
            </div>
            
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8941F] hover:from-[#B8941F] hover:to-[#9A7A1A] text-black font-semibold h-12 text-base tracking-wide transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                "ENVIAR ENLACE"
              )}
            </Button>
          </form>
          
          <div className="mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/login")}
              className="w-full border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all duration-300"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              VOLVER AL LOGIN
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
