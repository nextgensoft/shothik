// Re-export Prisma enums used across the app.
// The old Report interface (title, category, location) is replaced by the
// new normalized relational model — see ReportWithRelations in report.repository.ts.
export { ReportStatus, SuggestionStatus } from '@prisma/client';

export type VoteAction = 'UPVOTE' | 'DOWNVOTE';
