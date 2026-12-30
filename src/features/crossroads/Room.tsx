import { lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react';
import { getDefinition } from '../../core/definitions.js';
import type { SystemId } from '../../core/types.js';
import { getSystem, type ResultViewProps } from '../../registry.js';
import { ErrorBoundary } from '../../ui/ErrorBoundary.js';
import { loadRoomFonts } from '../../ui/fonts.js';
import { Loading } from '../../ui/Loading.js';
import type { Cast } from './session.js';

const views = new Map<SystemId, ComponentType<ResultViewProps>>();

function viewFor(id: SystemId): ComponentType<ResultViewProps> {
  let view = views.get(id);
  if (!view) {
    view = lazy(() => getSystem(id).loadResultView() as Promise<{ default: ComponentType<ResultViewProps> }>);
    views.set(id, view);
  }
  return view;
}

function Result({ cast }: { cast: Cast }) {
  const View = viewFor(cast.systemId);
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading label="Opening the reading" />}>
        <View result={cast.result} />
      </Suspense>
    </ErrorBoundary>
  );
}

/** One system's part of the session, in that system's colours. */
export function Room({ systemId, cast, children }: { systemId: SystemId; cast?: Cast; children?: ReactNode }) {
  useEffect(() => loadRoomFonts(systemId), [systemId]);
  const name = getDefinition(systemId).name;
  return (
    <section
      data-room={systemId}
      aria-labelledby={`room-${systemId}`}
      className="room min-w-0 rounded-lg border border-rule p-4 sm:p-6"
    >
      <h2 id={`room-${systemId}`} tabIndex={-1} className="text-2xl">
        {name}
      </h2>
      {cast && (
        <div className="mt-4">
          <Result cast={cast} />
        </div>
      )}
      {children}
    </section>
  );
}
