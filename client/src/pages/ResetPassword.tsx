import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, KeyRound, CheckCircle2 } from "lucide-react";

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const token = searchParams.get("token");
  
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error("Token inválido");
      setLocation("/login");
    }
  }, [token, setLocation]);

  const resetMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      setResetSuccess(true);
      toast.success("¡Contraseña actualizada!");
      setIsLoading(false);
    },
    onError: (error) => {
      toast.error(error.message || "Error al restablecer la contraseña");
      setIsLoading(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    
    if (newPassword.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    
    if (!token) {
      toast.error("Token inválido");
      return;
    }
    
    setIsLoading(true);
    resetMutation.mutate({ token, newPassword });
  };

  if (resetSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05),transparent_50%)]" />
        
        <Card className="w-full max-w-md relative bg-black border-[#D4AF37]/20 shadow-2xl shadow-[#D4AF37]/10">
          <CardHeader className="space-y-4 text-center pb-8">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-black" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-serif text-[#D4AF37] tracking-wide">
                ¡CONTRASEÑA ACTUALIZADA!
              </CardTitle>
              <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <p className="text-gray-300">
                Tu contraseña ha sido actualizada exitosamente.
              </p>
              <p className="text-gray-400 text-sm">
                Ya puedes iniciar sesión con tu nueva contraseña.
              </p>
            </div>
            
            <Button
              onClick={() => setLocation("/login")}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8941F] hover:from-[#B8941F] hover:to-[#9A7A1A] text-black font-semibold h-12 text-base tracking-wide transition-all duration-300"
            >
              IR AL LOGIN
            </Button>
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
              NUEVA CONTRASEÑA
            </CardTitle>
            <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            <CardDescription className="text-gray-400">
              Crea una nueva contraseña segura
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-gray-300">
                Nueva Contraseña
              </Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="bg-black/50 border-[#D4AF37]/30 text-white placeholder:text-gray-600 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-300">
                Confirmar Contraseña
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repite tu contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-black/50 border-[#D4AF37]/30 text-white placeholder:text-gray-600 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20"
              />
            </div>
            
            <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-lg p-4">
              <p className="text-sm text-gray-400">
                <strong className="text-[#D4AF37]">Requisitos:</strong>
              </p>
              <ul className="text-sm text-gray-400 mt-2 space-y-1 list-disc list-inside">
                <li>Mínimo 8 caracteres</li>
                <li>Combina letras, números y símbolos</li>
                <li>No uses contraseñas obvias</li>
              </ul>
            </div>
            
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8941F] hover:from-[#B8941F] hover:to-[#9A7A1A] text-black font-semibold h-12 text-base tracking-wide transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Actualizando...
                </>
              ) : (
                "ACTUALIZAR CONTRASEÑA"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
