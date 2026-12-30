/** The Markdown renderer is fetched only when there is model text to show. */
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary.js';

const MarkdownView = lazy(() => import('./MarkdownView.js'));

export function Markdown({ children }: { children: string }) {
  // Until it arrives, or if it cannot be fetched, the text is shown as written.
  const plain = <p className="whitespace-pre-wrap">{children}</p>;
  return (
    <ErrorBoundary fallback={plain}>
      <Suspense fallback={plain}>
        <MarkdownView>{children}</MarkdownView>
      </Suspense>
    </ErrorBoundary>
  );
}
