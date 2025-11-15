import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Copy, Check, UserPlus } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function InviteClients() {
  const [email, setEmail] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data: invitations, refetch } = trpc.invitations.getPendingInvitations.useQuery();
  const createInvitation = trpc.invitations.sendInvitation.useMutation({
    onSuccess: (data: any) => {
      toast.success("Invitación enviada exitosamente");
      setEmail("");
      refetch();
      
      // Copy to clipboard
      navigator.clipboard.writeText(window.location.origin + `/invite/${data.invitationCode}`);
      toast.success("Link copiado al portapapeles");
    },
    onError: (error: any) => {
      toast.error("Error: " + error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Ingresa un email válido");
      return;
    }
    createInvitation.mutate({ clientEmail: email, clientName: email.split('@')[0] });
  };

  const copyToClipboard = (link: string, code: string) => {
    navigator.clipboard.writeText(link);
    setCopiedCode(code);
    toast.success("Link copiado");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "accepted":
        return "Aceptada";
      case "expired":
        return "Expirada";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="bg-white border-b">
        <div className="container py-6">
          <Link href="/trainer/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Invitar Clientes</h1>
          <p className="text-gray-600 mt-2">
            Envía invitaciones a tus clientes para que puedan acceder a su rutina y registrar su progreso
          </p>
        </div>
      </div>

      <div className="container py-8 max-w-4xl">
        {/* Create Invitation Form */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-600" />
            Nueva Invitación
          </h2>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <div className="flex-1">
              <Input
                type="email"
                placeholder="email@cliente.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={createInvitation.isPending}
              />
            </div>
            <Button
              type="submit"
              disabled={createInvitation.isPending}
              className="bg-gradient-to-r from-purple-600 to-purple-700"
            >
              <Mail className="w-4 h-4 mr-2" />
              {createInvitation.isPending ? "Creando..." : "Crear Invitación"}
            </Button>
          </form>
          <p className="text-sm text-gray-500 mt-3">
            Se generará un link único que expira en 7 días. Compártelo con tu cliente para que se registre.
          </p>
        </Card>

        {/* Invitations List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Invitaciones Enviadas</h2>
          
          {!invitations || invitations.length === 0 ? (
            <Card className="p-12 text-center">
              <Mail className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No has enviado invitaciones aún</p>
              <p className="text-sm text-gray-400 mt-2">
                Crea tu primera invitación usando el formulario de arriba
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {invitations.map((invitation) => {
                const inviteLink = `${window.location.origin}/invite/${invitation.inviteCode}`;
                const isCopied = copiedCode === invitation.inviteCode;
                
                return (
                  <Card key={invitation.id} className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{invitation.email}</h3>
                          <Badge className={getStatusColor(invitation.status)}>
                            {getStatusText(invitation.status)}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-600">
                          <p>
                            <strong>Creada:</strong>{" "}
                            {new Date(invitation.createdAt).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          <p>
                            <strong>Expira:</strong>{" "}
                            {new Date(invitation.expiresAt).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>

                        {invitation.status === "pending" && (
                          <div className="mt-4">
                            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                              <code className="flex-1 text-sm text-gray-700 truncate">
                                {inviteLink}
                              </code>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyToClipboard(inviteLink, invitation.inviteCode)}
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-4 h-4 mr-2 text-green-600" />
                                    Copiado
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4 mr-2" />
                                    Copiar
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Card */}
        <Card className="mt-8 p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Cómo funciona</h3>
          <ul className="text-blue-800 space-y-2 text-sm">
            <li>1. Crea una invitación ingresando el email de tu cliente</li>
            <li>2. Comparte el link generado con tu cliente (por WhatsApp, email, etc.)</li>
            <li>3. Tu cliente accederá al link, iniciará sesión y aceptará la invitación</li>
            <li>4. Una vez aceptada, podrás asignarle rutinas y ver su progreso</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

