"use client";

import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { proofreadStudentComment } from "@/lib/actions";
import { CommentUploadSchema, type CommentUploadValues } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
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
      {pending ? <LoadingSpinner /> : "Proofread Comments"}
    </Button>
  );
}

export default function CommentUploadForm() {
  const [state, formAction] = useFormState(
    proofreadStudentComment,
    initialState
  );
  const router = useRouter();

  const form = useForm<CommentUploadValues>({
    resolver: zodResolver(CommentUploadSchema),
    defaultValues: {
      studentName: "",
      gender: undefined,
      subjectSpecificStrength: "",
      subjectSpecificTarget: "",
    },
  });

  useEffect(() => {
    try {
      const savedData = localStorage.getItem("commentFormData");
      if (savedData) {
        form.reset(JSON.parse(savedData));
      }
    } catch (error) {
      console.error(
        "Failed to parse comment form data from localStorage",
        error
      );
    }
  }, [form]);

  useEffect(() => {
    if (state.success && state.data) {
      toast.success("Comments proofread. Redirecting to results...");

      localStorage.setItem("commentResults", JSON.stringify(state.data));
      router.push("/comment-results");
    } else if (!state.success && state.message) {
      toast.error(state.message);
    }
  }, [state, router, toast]);

  const onSubmit = (values: CommentUploadValues) => {
    localStorage.setItem("commentFormData", JSON.stringify(values));
    formAction(values);
  };

  return (
    <>
      <CardHeader className="p-0 mb-6">
        <CardTitle className="font-headline text-2xl">
          Upload Comments
        </CardTitle>
        <CardDescription>
          Enter student details and comments for AI-powered proofreading.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="studentName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Smith" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="subjectSpecificStrength"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject Specific Strength</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter strength comment..."
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="subjectSpecificTarget"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject Specific Target</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter target comment..."
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <SubmitButton />
        </form>
      </Form>
    </>
  );
}
