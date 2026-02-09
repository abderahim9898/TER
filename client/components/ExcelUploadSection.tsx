import { useState } from "react";
import { Upload, AlertCircle, Check } from "lucide-react";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ADMIN_PASSWORD = "ADMIN123";

interface ExcelUploadSectionProps {
  language?: "ar" | "fr";
}

export default function ExcelUploadSection({
  language = "fr",
}: ExcelUploadSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (
      !file.name.endsWith(".xlsx") &&
      !file.name.endsWith(".xls") &&
      !file.name.endsWith(".csv")
    ) {
      setUploadStatus("error");
      setUploadMessage(
        language === "fr"
          ? "Veuillez sélectionner un fichier Excel (.xlsx, .xls) ou CSV"
          : "يرجى تحديد ملف Excel (.xlsx, .xls) أو CSV",
      );
      return;
    }

    setSelectedFile(file);
    setShowPasswordDialog(true);
    setPasswordInput("");
  };

  const handlePasswordSubmit = async () => {
    if (passwordInput !== ADMIN_PASSWORD) {
      setUploadStatus("error");
      setUploadMessage(
        language === "fr" ? "Mot de passe incorrect" : "كلمة المرور غير صحيحة",
      );
      setPasswordInput("");
      setShowPasswordDialog(false);
      return;
    }

    setShowPasswordDialog(false);
    await performFileUpload(selectedFile!);
  };

  const performFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadStatus("idle");

    try {
      console.log(`Uploading file: ${file.name} (${file.size} bytes)`);

      // Read file as ArrayBuffer
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;

          // Parse Excel file using XLSX
          const workbook = XLSX.read(arrayBuffer, { type: "array" });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];

          // Get all data including headers
          const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as (
            | string
            | number
            | boolean
            | null
          )[][];

          if (!rows || rows.length === 0) {
            throw new Error(
              language === "fr"
                ? "Aucune donnée trouvée dans le fichier"
                : "لم يتم العثور على بيانات في الملف",
            );
          }

          console.log(`Parsed ${rows.length} rows from Excel file`);
          console.log("Sending to Google Apps Script...");

          // Send to Google Apps Script in the expected format
          const payload = {
            action: "appendRows",
            rows: rows,
          };

          const response = await fetch("https://script.google.com/macros/s/AKfycbyj8qTmgAVLPDxNuNxLU3RFwcpxNun7QOiXCByEQ6Gn4BJU3vOzcqXlZq9ror4W_0ID/exec", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });

          console.log(`Response status: ${response.status}`);

          if (!response.ok) {
            const errorText = await response.text();
            console.error("Upload error response:", errorText);
            throw new Error(
              `Upload failed: ${response.status} ${response.statusText}`,
            );
          }

          const data = await response.json();
          console.log("Upload successful:", data);

          if (!data.success) {
            throw new Error(data.error || "Upload failed");
          }

          setUploadStatus("success");
          setUploadMessage(
            language === "fr"
              ? `${data.rowsAdded} lignes ajoutées avec succès`
              : `تمت إضافة ${data.rowsAdded} صفوف بنجاح`,
          );

          // Reset after 3 seconds
          setTimeout(() => {
            setUploadStatus("idle");
            setUploadMessage("");
            setSelectedFile(null);
          }, 3000);
        } catch (error) {
          console.error("Upload error:", error);
          setUploadStatus("error");
          setUploadMessage(
            error instanceof Error
              ? error.message
              : language === "fr"
                ? "Erreur lors du téléchargement"
                : "خطأ في التحميل",
          );
          setIsUploading(false);
        }
      };

      reader.onerror = () => {
        setUploadStatus("error");
        setUploadMessage(
          language === "fr"
            ? "Erreur lors de la lecture du fichier"
            : "خطأ في قراءة الملف",
        );
        setIsUploading(false);
      };

      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error("Error preparing upload:", error);
      setUploadStatus("error");
      setUploadMessage(
        error instanceof Error
          ? error.message
          : language === "fr"
            ? "Erreur lors du téléchargement"
            : "خطأ في التحميل",
      );
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-white border-2 border-dashed border-blue-300 rounded-xl p-8">
          <div className="text-center">
            <div className="flex justify-center mb-4" />

            <label className="inline-flex">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileSelect}
                disabled={isUploading}
                className="hidden"
              />
              <button
                onClick={(e) => {
                  const input = (e.target as HTMLButtonElement)
                    .previousElementSibling as HTMLInputElement;
                  input.click();
                }}
                disabled={isUploading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Upload size={20} />
                {isUploading
                  ? language === "fr"
                    ? "Téléchargement..."
                    : "جاري التحميل..."
                  : language === "fr"
                    ? "Sélectionner un Fichier"
                    : "اختر ملف"}
              </button>
            </label>

            {/* Status Messages */}
            {uploadStatus === "success" && (
              <div className="mt-4 flex items-center justify-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <Check size={20} className="text-green-600" />
                <span className="text-green-700 font-semibold">
                  {uploadMessage}
                </span>
              </div>
            )}

            {uploadStatus === "error" && (
              <div className="mt-4 flex items-center justify-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={20} className="text-red-600" />
                <span className="text-red-700 font-semibold">
                  {uploadMessage}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {language === "fr"
                ? "Entrez le mot de passe admin"
                : "أدخل كلمة المرور الإدارية"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder={language === "fr" ? "Mot de passe" : "كلمة المرور"}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handlePasswordSubmit();
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPasswordDialog(false);
                setSelectedFile(null);
                setPasswordInput("");
              }}
            >
              {language === "fr" ? "Annuler" : "إلغاء"}
            </Button>
            <Button onClick={handlePasswordSubmit}>
              {language === "fr" ? "Confirmer" : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
