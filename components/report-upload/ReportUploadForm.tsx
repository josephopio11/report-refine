"use client";

import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { processReport } from "@/lib/actions";
import { FileCheck2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { toast } from "sonner";
import { LoadingSpinner } from "../shared/LoadingSpinner";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <LoadingSpinner /> : "Proofread Report"}
    </Button>
  );
}

export default function ReportUploadForm() {
  const [formState, formAction] = useFormState(processReport, initialState);
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const { pending } = useFormStatus();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (pending) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval);
            return prev;
          }
          return prev + 5;
        });
      }, 500);
    } else {
      setProgress(0);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [pending]);

  useEffect(() => {
    if (formState.success && formState.data) {
      setProgress(100);
      toast.success("Report processed successfully. Redirecting to results...");

      localStorage.setItem("reportResults", JSON.stringify(formState.data));
      router.push("/report-results");
    } else if (!formState.success && formState.message) {
      setProgress(0);
      toast({
        title: "Error",
        description: formState.message,
        variant: "destructive",
      });
    }
  }, [formState, router, toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  return (
    <>
      <CardHeader className="p-0 mb-6">
        <CardTitle className="font-headline text-2xl">Upload Report</CardTitle>
        <CardDescription>
          Upload a student&apos;s report in PDF format for AI-powered
          proofreading.
        </CardDescription>
      </CardHeader>
      <form ref={formRef} action={formAction} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="report">PDF File</Label>
          <div className="relative">
            <Input
              id="report"
              name="report"
              type="file"
              accept="application/pdf"
              required
              className="hidden"
              onChange={handleFileChange}
            />
            <Label
              htmlFor="report"
              className="flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <div className="text-center">
                {file ? (
                  <>
                    <FileCheck2 className="mx-auto h-8 w-8 text-green-500" />
                    <p className="mt-2 text-sm font-medium">{fileName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Click to change file
                    </p>
                  </>
                ) : (
                  <>
                    <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-sm font-medium">
                      Click to upload or drag & drop
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      PDF only (max 5MB)
                    </p>
                  </>
                )}
              </div>
            </Label>
          </div>
        </div>

        {pending && (
          <div className="space-y-2">
            <Label>Processing...</Label>
            <Progress value={progress} />
            <p className="text-sm text-muted-foreground text-center">
              Please wait while we analyze your report.
            </p>
          </div>
        )}

        <SubmitButton />
      </form>
    </>
  );
}
