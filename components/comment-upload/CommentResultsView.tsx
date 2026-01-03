"use client";

import type { ProofreadStudentCommentsOutput } from "@/ai/flows/proofread-student-comments";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Clipboard, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CommentResultsView() {
  const [results, setResults] = useState<ProofreadStudentCommentsOutput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState<"strength" | "target" | null>(null);

  useEffect(() => {
    try {
      const storedResults = localStorage.getItem("commentResults");
      if (storedResults) {
        setResults(JSON.parse(storedResults));
      }
    } catch (error) {
      console.error("Failed to parse comment results from localStorage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCopy = (text: string, type: "strength" | "target") => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  if (isLoading) {
    return <div className="text-center py-10">Loading results...</div>;
  }

  if (!results) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-headline font-semibold mb-4">
          No Results Found
        </h2>
        <p className="text-muted-foreground mb-6">
          We couldn&apos;t find any proofreading results. Please submit comments
          first.
        </p>
        <Button asChild>
          <Link href="/">
            <ArrowLeft />
            Back to Upload
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Button asChild variant="outline" className="mb-4">
          <Link href="/">
            <ArrowLeft />
            Back to Upload
          </Link>
        </Button>
        <h1 className="text-4xl font-headline font-bold">Corrected Comments</h1>
        <p className="text-muted-foreground mt-2">
          Here are the AI-powered corrections for the student comments.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Corrected Subject Specific Strength
          </CardTitle>
        </CardHeader>
        <CardContent className="relative">
          <p className="text-lg leading-relaxed">
            {results.correctedSubjectSpecificStrength}
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4"
            onClick={() =>
              handleCopy(results.correctedSubjectSpecificStrength, "strength")
            }
          >
            {copied === "strength" ? (
              <ClipboardCheck className="text-green-500" />
            ) : (
              <Clipboard />
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Corrected Subject Specific Target
          </CardTitle>
        </CardHeader>
        <CardContent className="relative">
          <p className="text-lg leading-relaxed">
            {results.correctedSubjectSpecificTarget}
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4"
            onClick={() =>
              handleCopy(results.correctedSubjectSpecificTarget, "target")
            }
          >
            {copied === "target" ? (
              <ClipboardCheck className="text-green-500" />
            ) : (
              <Clipboard />
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
