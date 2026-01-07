import { useState, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { seedDatabase } from "../utils/seedDatabase";
import { Button } from "./ui/button";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Loader2, CheckCircle2, XCircle, Database } from "lucide-react";

const FirebaseStatus = () => {
  const [status, setStatus] = useState<"loading" | "connected" | "error">("loading");
  const [docCount, setDocCount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [seeding, setSeeding] = useState(false);

  const checkConnection = async () => {
    setStatus("loading");
    try {
      // Check if config exists
      const config = db.app.options;
      if (!config.apiKey) {
        throw new Error("API Key missing. Check .env file.");
      }

      // Try to fetch products
      const querySnapshot = await getDocs(collection(db, "products"));
      setDocCount(querySnapshot.size);
      setStatus("connected");
    } catch (error) {
      console.error("Firebase connection error:", error);
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Unknown connection error");
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    const result = await seedDatabase();
    setSeeding(false);
    if (result.success) {
      checkConnection();
      window.location.reload(); // Reload to update the main list
    } else {
      setErrorMessage(result.message);
      setStatus("error");
    }
  };

  if (status === "loading") {
    return (
      <div className="p-4 bg-muted/20 rounded-lg flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Verificando conexão com Firebase...</span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert variant="destructive" className="mb-6">
        <XCircle className="h-4 w-4" />
        <AlertTitle>Erro de Conexão</AlertTitle>
        <AlertDescription className="flex flex-col gap-2">
          <p className="font-semibold">{errorMessage}</p>
          <div className="text-xs font-mono bg-black/10 p-2 rounded break-all">
             Project ID detectado: {db.app.options.projectId || "Não encontrado"}
          </div>
          <div className="text-xs text-muted-foreground">
             Dica: Se o Project ID estiver correto, verifique se o banco "Firestore Database" foi criado no console do Firebase.
          </div>
          <Button variant="outline" size="sm" onClick={checkConnection} className="w-fit">
            Tentar Novamente
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="mb-6 border-green-500/50 bg-green-500/10">
      <CheckCircle2 className="h-4 w-4 text-green-600" />
      <AlertTitle className="text-green-600">Conectado ao Firebase</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <p className="text-sm text-green-700">
          Encontrados {docCount} produtos no banco de dados.
        </p>
        {docCount === 0 && (
          <div className="mt-2">
            <p className="text-sm text-amber-600 mb-2">
              O banco de dados está vazio. Deseja adicionar produtos de exemplo?
            </p>
            <Button 
              onClick={handleSeed} 
              disabled={seeding}
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {seeding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Populando...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Popular Banco de Dados
                </>
              )}
            </Button>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};

export default FirebaseStatus;
