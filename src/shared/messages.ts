export enum RedBinMessageType {
  START_CLEAN_ALL = "REDBIN_START_CLEAN_ALL",
  START_SELECTOR = "REDBIN_START_SELECTOR",
  DELETE_SELECTED = "REDBIN_DELETE_SELECTED",
  CANCEL = "REDBIN_CANCEL",
  PAUSE = "REDBIN_PAUSE",
  RESUME = "REDBIN_RESUME",
  PROGRESS = "REDBIN_PROGRESS",
  FINISHED = "REDBIN_FINISHED",
  ERROR = "REDBIN_ERROR",
  SELECTION_CHANGED = "REDBIN_SELECTION_CHANGED",
}

export type RedBinMessage =
  | { type: RedBinMessageType.START_CLEAN_ALL }
  | { type: RedBinMessageType.START_SELECTOR }
  | { type: RedBinMessageType.DELETE_SELECTED }
  | { type: RedBinMessageType.CANCEL }
  | { type: RedBinMessageType.PAUSE }
  | { type: RedBinMessageType.RESUME }
  | {
      type: RedBinMessageType.PROGRESS;
      removed: number;
      total?: number;
      percentage?: number;
      currentStep: string;
    }
  | {
      type: RedBinMessageType.FINISHED;
      removed: number;
      failed: number;
    }
  | {
      type: RedBinMessageType.ERROR;
      error: string;
    }
  | {
      type: RedBinMessageType.SELECTION_CHANGED;
      selected: number;
    };
