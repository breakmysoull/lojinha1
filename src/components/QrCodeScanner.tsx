import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface QrCodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

const QrCodeScanner = ({ isOpen, onClose, onScanSuccess }: QrCodeScannerProps) => {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Small timeout to ensure DOM is ready inside Dialog
      const timer = setTimeout(() => {
        try {
          if (!scannerRef.current) {
            scannerRef.current = new Html5QrcodeScanner(
              "reader",
              { 
                fps: 10, 
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0,
                showTorchButtonIfSupported: true
              },
              /* verbose= */ false
            );

            scannerRef.current.render(
              (decodedText) => {
                onScanSuccess(decodedText);
                onClose();
              },
              (errorMessage) => {
                // Scan errors are common while moving camera, ignore them for UI
                // console.warn(errorMessage);
              }
            );
          }
        } catch (err) {
          console.error("Error initializing scanner:", err);
          setError("Não foi possível iniciar a câmera. Verifique as permissões.");
        }
      }, 100);

      return () => {
        clearTimeout(timer);
        if (scannerRef.current) {
          scannerRef.current.clear().catch(console.error);
          scannerRef.current = null;
        }
      };
    }
  }, [isOpen, onClose, onScanSuccess]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Escanear QR Code / Código de Barras</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center justify-center min-h-[300px] w-full">
          {error ? (
            <div className="text-center text-destructive p-4">
              <p>{error}</p>
              <Button onClick={onClose} variant="outline" className="mt-4">
                Fechar
              </Button>
            </div>
          ) : (
            <div id="reader" className="w-full"></div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QrCodeScanner;
