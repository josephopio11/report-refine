import { config } from 'dotenv';
config();

import '@/ai/flows/proofread-student-comments.ts';
import '@/ai/flows/proofread-student-report.ts';
import '@/ai/flows/generate-summary-of-suggestions.ts';