"use client";

import type { ProofreadStudentReportOutput } from "@/ai/flows/proofread-student-report";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Download, PenLine } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ReportResultsView() {
  const [results, setResults] = useState<ProofreadStudentReportOutput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedResults = localStorage.getItem("reportResults");
      if (storedResults) {
        setResults(JSON.parse(storedResults));
      }
    } catch (error) {
      console.error("Failed to parse report results from localStorage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const exportToCsv = () => {
    if (!results || !results.suggestions) return;
    const headers = [
      "Subject",
      "Section",
      "Original Text",
      "Corrected Text",
      "Reason",
    ];
    const csvContent = [
      headers.join(","),
      ...results.suggestions.map((s) =>
        [
          `"${s.subject?.replace(/"/g, '""') || ""}"`,
          `"${s.section?.replace(/"/g, '""') || ""}"`,
          `"${s.originalText.replace(/"/g, '""')}"`,
          `"${s.correctedText.replace(/"/g, '""')}"`,
          `"${s.reason.replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "report-suggestions.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          We couldn&apos;t find any proofreading results. Please upload a report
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
    <div className="space-y-8">
      <div>
        <Button asChild variant="outline" className="mb-4">
          <Link href="/">
            <ArrowLeft />
            Back to Upload
          </Link>
        </Button>
        <h1 className="text-4xl font-headline font-bold">
          Proofreading Results
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Summary of Suggestions
          </CardTitle>
          <CardDescription>{results.summary}</CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">
              Detailed Suggestions
            </CardTitle>
            <CardDescription>
              {results.suggestions.length} suggestion
              {results.suggestions.length !== 1 ? "s" : ""} found.
            </CardDescription>
          </div>
          <Button
            onClick={exportToCsv}
            disabled={!results.suggestions || results.suggestions.length === 0}
          >
            <Download />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          {results.suggestions && results.suggestions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[15%]">Subject</TableHead>
                    <TableHead className="w-[15%]">Section</TableHead>
                    <TableHead>Original</TableHead>
                    <TableHead>Correction</TableHead>
                    <TableHead className="w-[25%]">Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.suggestions.map((suggestion, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {suggestion.subject}
                      </TableCell>
                      <TableCell>{suggestion.section}</TableCell>
                      <TableCell className="text-destructive/80 line-through">
                        {suggestion.originalText}
                      </TableCell>
                      <TableCell className="text-green-600">
                        {suggestion.correctedText}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {suggestion.reason}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-10">
              <PenLine className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Suggestions</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                The report looks great! No corrections needed.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
