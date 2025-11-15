import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle, XCircle, UserPlus } from "lucide-react";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function AcceptInvite() {
  const [, params] = useRoute("/invite/:code");
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [accepted, setAccepted] = useState(false);

  const code = params?.code || "";

  const { data: invitation, isLoading, error } = trpc.invitations.getInvitation.useQuery(
    { code },
    { enabled: !!code }
  );

  const acceptInvitation = trpc.invitations.acceptInvitation.useMutation({
    onSuccess: () => {
      setAccepted(true);
      toast.success("¡Invitación aceptada! Redirigiendo...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    },
    onError: (error: any) => {
      toast.error("Error: " + error.message);
    },
  });

  useEffect(() => {
    if (isAuthenticated && invitation && !accepted && !acceptInvitation.isPending) {
      // Auto-accept when user is logged in
      acceptInvitation.mutate({ code });
    }
  }, [isAuthenticated, invitation, accepted]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-12 text-center max-w-md">
          <Loader2 className="w-16 h-16 mx-auto text-purple-600 animate-spin mb-4" />
          <p className="text-gray-600">Verificando invitación...</p>
        </Card>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-12 text-center max-w-md">
          <XCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invitación Inválida</h1>
          <p className="text-gray-600 mb-6">
            {error?.message || "Esta invitación no existe, ya fue usada o ha expirado."}
          </p>
          <Button onClick={() => navigate("/")}>
            Ir al Inicio
          </Button>
        </Card>
      </div>
    );
  }

  if (accepted || acceptInvitation.isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-12 text-center max-w-md">
          <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Invitación Aceptada!</h1>
          <p className="text-gray-600 mb-6">
            Ahora estás conectado con tu entrenador. Redirigiendo a tu dashboard...
          </p>
          <Loader2 className="w-8 h-8 mx-auto text-purple-600 animate-spin" />
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-12 text-center max-w-md">
          <UserPlus className="w-16 h-16 mx-auto text-purple-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invitación de Cliente</h1>
          <p className="text-gray-600 mb-2">
            Has sido invitado a unirte a <strong>Fitness Tracker Pro</strong> como cliente
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Email: <strong>{invitation.clientEmail}</strong>
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-blue-900 mb-2">\u00bfQué obtendrás como cliente?</h3>
            <ul className="text-blue-800 space-y-1 text-sm">
              <li>✓ Acceso a tu rutina personalizada</li>
              <li>✓ Registro de entrenamientos y progreso</li>
              <li>✓ Seguimiento con fotos y medidas</li>
              <li>✓ Comunicación directa con tu entrenador</li>
            </ul>
          </div>

          <a href={getLoginUrl('client')}>
            <Button size="lg" className="w-full bg-gradient-to-r from-purple-600 to-purple-700">
              Iniciar Sesión para Aceptar
            </Button>
          </a>
          
          <p className="text-xs text-gray-500 mt-4">
            Al aceptar, se creará tu perfil de cliente y serás vinculado a tu entrenador
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
      <Card className="p-12 text-center max-w-md">
        <Loader2 className="w-16 h-16 mx-auto text-purple-600 animate-spin mb-4" />
        <p className="text-gray-600">Aceptando invitación...</p>
      </Card>
    </div>
  );
}

