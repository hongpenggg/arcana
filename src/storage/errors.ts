export type StorageErrorCode =
  /** No IndexedDB, or the browser refuses it (some private modes). */
  | 'unavailable'
  /** Another tab holds an older version of the database open. */
  | 'blocked'
  | 'quota'
  | 'invalid'
  | 'not_found'
  | 'unknown';

const MESSAGES: Record<StorageErrorCode, string> = {
  unavailable: 'This browser is not letting the app save. Private browsing can cause this.',
  blocked: 'Arcana is open in another tab on an older version. Close that tab and try again.',
  quota: 'There is no room left to save. Export your Grimoire, then delete some entries.',
  invalid: 'That data is not in a form the Grimoire can read.',
  not_found: 'That entry no longer exists.',
  unknown: 'Something went wrong while saving or reading. Try again.',
};

export class StorageError extends Error {
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, detail?: string, options?: ErrorOptions) {
    super(detail ? `${MESSAGES[code]} ${detail}` : MESSAGES[code], options);
    this.name = 'StorageError';
    this.code = code;
  }
}

export function toStorageError(error: unknown): StorageError {
  if (error instanceof StorageError) return error;
  const name = error instanceof Error || error instanceof DOMException ? error.name : '';
  const code: StorageErrorCode =
    name === 'QuotaExceededError'
      ? 'quota'
      : name === 'SecurityError' || name === 'InvalidStateError'
        ? 'unavailable'
        : name === 'VersionError'
          ? 'blocked'
          : 'unknown';
  return new StorageError(code, undefined, { cause: error });
}
