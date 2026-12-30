import { lazy, type ComponentType } from 'react';
import { useParams } from 'react-router';
import { getSystem, isSystemId, systems } from '../registry.js';
import type { SystemId } from '../core/types.js';
import NotFoundPage from './NotFoundPage.js';

const lazyBySystem = (load: (id: SystemId) => () => Promise<{ default: ComponentType }>) =>
  Object.fromEntries(systems.map((s) => [s.definition.id, lazy(load(s.definition.id))])) as unknown as Record<SystemId, ComponentType>;

const experiences = lazyBySystem((id) => getSystem(id).loadExperience);
const encyclopedias = lazyBySystem((id) => getSystem(id).loadEncyclopedia);

export function OraclePage() {
  const { systemId } = useParams();
  if (!isSystemId(systemId)) return <NotFoundPage />;
  const Page = experiences[systemId];
  return <Page key={systemId} />;
}

export function EncyclopediaPage() {
  const { systemId } = useParams();
  if (!isSystemId(systemId)) return <NotFoundPage />;
  const Page = encyclopedias[systemId];
  return <Page key={systemId} />;
}
