/** A saved or daily result, drawn by its own oracle's ResultView. */
import { lazy, Suspense, type ComponentType } from 'react';
import type { OracleResult, SystemId } from '../../core/types.js';
import { getSystem, type ResultViewProps } from '../../registry.js';
import { ErrorBoundary } from '../../ui/ErrorBoundary.js';
import { loadRoomFonts } from '../../ui/fonts.js';
import { Loading } from '../../ui/Loading.js';

type View = ComponentType<ResultViewProps>;
const views = new Map<SystemId, View>();

function viewFor(id: SystemId): View {
  let view = views.get(id);
  if (!view) {
    view = lazy(getSystem(id).loadResultView as unknown as () => Promise<{ default: View }>);
    views.set(id, view);
    loadRoomFonts(id);
  }
  return view;
}

export function ResultBlock({ result, compact }: { result: OracleResult; compact?: boolean }) {
  const View = viewFor(result.systemId);
  return (
    <ErrorBoundary resetKey={result.systemId}>
      <Suspense fallback={<Loading label="Laying out the reading" />}>
        {/* The oracle's own room, so its result looks as it did when it fell. */}
        <div data-room={result.systemId} className="room overflow-x-auto rounded-md p-3 sm:p-5">
          <View result={result} compact={compact} />
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}
