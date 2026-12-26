/** Size limits shared by the client, the server and import. Characters unless named otherwise. */
export const LIMITS = {
  question: 500,
  message: 1000,
  historyTurns: 12,
  historyTurn: 8000,
  interpretation: 12000,
  crossroadsInterpretation: 4000,
  crossroadsMinReadings: 2,
  crossroadsMaxReadings: 3,
  spreadName: 80,
  spreadDescription: 300,
  positionName: 60,
  positionDescription: 300,
  spreadPositions: 36,
  requestBytes: 48 * 1024,
  /** Serialised size of one result. */
  resultBytes: 16 * 1024,
} as const;
