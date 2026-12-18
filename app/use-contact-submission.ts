'use client';

import { useRef } from 'react';
import { newRequestId } from './local-api';

type Inquiry = { name: string; email: string; topic: string; message: string };

// A lost response may follow a successful save. Compare the actual details
// when sending, so an edit that is undone or cancelled keeps the same key.
export function useContactSubmission() {
  const attempt = useRef<{ details: string; id: string } | null>(null);
  return {
    body({ name, email, topic, message }: Inquiry) {
      const fields = { name: name.trim(), email: email.trim(), topic, message: message.trim() };
      const details = JSON.stringify(fields);
      if (attempt.current?.details !== details) {
        attempt.current = { details, id: newRequestId() };
      }
      return JSON.stringify({ ...fields, submission_id: attempt.current.id });
    },
    clear() { attempt.current = null; },
  };
}
