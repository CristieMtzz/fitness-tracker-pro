import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Dumbbell, User, UserCog } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"client" | "trainer">("client");
  const [isLoading, setIsLoading] = useState(false);

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: () => {
      toast.success("¡Cuenta creada exitosamente!");
      toast.info("Por favor inicia sesión con tus credenciales");
      setLocation("/login");
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear la cuenta");
      setIsLoading(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    
    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    
    setIsLoading(true);
    registerMutation.mutate({ name, email, password, role });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05),transparent_50%)]" />
      
      <Card className="w-full max-w-md relative bg-black border-[#D4AF37]/20 shadow-2xl shadow-[#D4AF37]/10">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
            <Dumbbell className="w-8 h-8 text-black" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-serif text-[#D4AF37] tracking-wide">
              CREAR CUENTA
            </CardTitle>
            <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            <CardDescription className="text-gray-400">
              Únete a Fitness Tracker Pro
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-300">
                Nombre Completo
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-black/50 border-[#D4AF37]/30 text-white placeholder:text-gray-600 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20"
              />
            </div>
            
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
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            
            <div className="space-y-3">
              <Label className="text-gray-300">Tipo de Cuenta</Label>
              <RadioGroup value={role} onValueChange={(value) => setRole(value as "client" | "trainer")}>
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-[#D4AF37]/30 bg-black/30 hover:bg-[#D4AF37]/5 transition-colors cursor-pointer">
                  <RadioGroupItem value="client" id="client" className="border-[#D4AF37] text-[#D4AF37]" />
                  <Label htmlFor="client" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-[#D4AF37]" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Cliente</div>
                      <div className="text-sm text-gray-400">Recibe entrenamientos y seguimiento</div>
                    </div>
                  </Label>
                </div>
                
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-[#D4AF37]/30 bg-black/30 hover:bg-[#D4AF37]/5 transition-colors cursor-pointer">
                  <RadioGroupItem value="trainer" id="trainer" className="border-[#D4AF37] text-[#D4AF37]" />
                  <Label htmlFor="trainer" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center">
                      <UserCog className="w-5 h-5 text-[#D4AF37]" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Entrenador</div>
                      <div className="text-sm text-gray-400">Gestiona clientes y rutinas</div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
            
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8941F] hover:from-[#B8941F] hover:to-[#9A7A1A] text-black font-semibold h-12 text-base tracking-wide transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando cuenta...
                </>
              ) : (
                "CREAR CUENTA"
              )}
            </Button>
          </form>
          
          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#D4AF37]/20" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-black text-gray-500">¿Ya tienes cuenta?</span>
              </div>
            </div>
            
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/login")}
              className="mt-4 w-full border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all duration-300"
            >
              INICIAR SESIÓN
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
