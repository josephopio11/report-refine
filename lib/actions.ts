
'use server';

import { proofreadStudentReport } from '@/ai/flows/proofread-student-report';
import { proofreadStudentComments } from '@/ai/flows/proofread-student-comments';
import { CommentUploadSchema } from '@/lib/schemas';
import type { CommentUploadValues } from '@/lib/schemas';
import pdf from 'pdf-parse';

export async function processReport(prevState: any, formData: FormData) {
  const file = formData.get('report') as File;
  if (!file || file.size === 0) {
    return { success: false, message: 'No file uploaded or file is empty.' };
  }
  if (file.type !== 'application/pdf') {
    return { success: false, message: 'Invalid file type. Please upload a PDF.' };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const data: { text: string } = await pdf(buffer);
    const text = data.text;

    if (!text.trim()) {
      return { success: false, message: 'Could not extract text from PDF. The document might be empty or image-based.' };
    }

    const result = await proofreadStudentReport({ reportText: text });
    
    // TODO: Implement Firestore write operation here to persist the result.
    // e.g. await db.collection('reports').add({ originalText: text, ...result, createdAt: serverTimestamp() });

    return { success: true, data: result };
  } catch (e) {
    const error = e instanceof Error ? e : new Error('An unknown error occurred');
    console.error('Error processing report:', error);
    return { success: false, message: `An unexpected error occurred: ${error.message}` };
  }
}

export async function proofreadStudentComment(prevState: any, data: CommentUploadValues) {
  const validatedFields = CommentUploadSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid form data.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await proofreadStudentComments(validatedFields.data);

    // TODO: Implement Firestore write operation here to persist the result.
    // e.g. await db.collection('comments').add({ ...validatedFields.data, ...result, createdAt: serverTimestamp() });

    return { success: true, data: result };
  } catch (e) {
    const error = e instanceof Error ? e : new Error('An unknown error occurred');
    console.error('Error proofreading comments:', error);
    return { success: false, message: `An unexpected error occurred: ${error.message}` };
  }
}
