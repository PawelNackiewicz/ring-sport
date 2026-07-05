"use client";

/* -------------------------------------------------------------------------- */
/*  Bag configurator — state context                                          */
/*                                                                            */
/*  A reducer holds the whole BagConfiguratorState plus the wizard position;  */
/*  both are persisted to localStorage so an abandoned configuration is       */
/*  restored on return. Steps read and write through `useBagConfigurator()`.  */
/* -------------------------------------------------------------------------- */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

import { createDefaultBagState, normalizeBagState } from "./defaults";
import { validateBagStep } from "./validation";
import {
  BAG_CONFIGURATOR_STEPS,
  type BagConfigGroupKey,
  type BagConfiguratorState,
  type BagConfiguratorStepId,
  type BagStepErrors,
} from "./types";

const STORAGE_KEY = "ring-sport:bag-configurator:v1";

type WizardState = {
  config: BagConfiguratorState;
  stepIndex: number;
  /** Highest step reached — the stepper allows free jumps up to here. */
  maxVisitedIndex: number;
  /** Steps whose errors are shown (the user tried to leave them invalid). */
  revealedErrors: BagConfiguratorStepId[];
  hydrated: boolean;
};

type WizardAction =
  | {
      type: "updateGroup";
      group: BagConfigGroupKey;
      values: Partial<BagConfiguratorState[BagConfigGroupKey]>;
    }
  | { type: "goToStep"; stepIndex: number }
  | { type: "revealErrors"; step: BagConfiguratorStepId }
  | { type: "hydrate"; config: BagConfiguratorState; stepIndex: number }
  | { type: "reset" };

function initialWizardState(): WizardState {
  return {
    config: createDefaultBagState(),
    stepIndex: 0,
    maxVisitedIndex: 0,
    revealedErrors: [],
    hydrated: false,
  };
}

function clampStep(index: number): number {
  return Math.min(Math.max(index, 0), BAG_CONFIGURATOR_STEPS.length - 1);
}

function reducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "updateGroup":
      return {
        ...state,
        config: normalizeBagState({
          ...state.config,
          [action.group]: { ...state.config[action.group], ...action.values },
        }),
      };
    case "goToStep": {
      const stepIndex = clampStep(action.stepIndex);
      return {
        ...state,
        stepIndex,
        maxVisitedIndex: Math.max(state.maxVisitedIndex, stepIndex),
      };
    }
    case "revealErrors":
      return state.revealedErrors.includes(action.step)
        ? state
        : { ...state, revealedErrors: [...state.revealedErrors, action.step] };
    case "hydrate": {
      const stepIndex = clampStep(action.stepIndex);
      return {
        ...state,
        config: normalizeBagState(action.config),
        stepIndex,
        maxVisitedIndex: stepIndex,
        hydrated: true,
      };
    }
    case "reset":
      return { ...initialWizardState(), hydrated: true };
  }
}

/** Merge a stored (possibly older-schema) config over fresh defaults. */
function mergeStoredConfig(stored: unknown): BagConfiguratorState {
  const defaults = createDefaultBagState();
  if (typeof stored !== "object" || stored === null) return defaults;
  const partial = stored as Partial<Record<BagConfigGroupKey, object>>;
  return (Object.keys(defaults) as BagConfigGroupKey[]).reduce(
    (config, group) => ({
      ...config,
      [group]: { ...defaults[group], ...(partial[group] ?? {}) },
    }),
    defaults,
  );
}

type BagConfiguratorContextValue = {
  config: BagConfiguratorState;
  step: BagConfiguratorStepId;
  stepIndex: number;
  stepCount: number;
  maxVisitedIndex: number;
  /** Errors of the current step; empty object when the step is valid. */
  currentErrors: BagStepErrors;
  /** Only show errors after the user tried to leave an invalid step. */
  errorsRevealed: boolean;
  updateGroup: <G extends BagConfigGroupKey>(
    group: G,
    values: Partial<BagConfiguratorState[G]>,
  ) => void;
  goNext: () => void;
  goBack: () => void;
  goToStep: (index: number) => void;
  reset: () => void;
};

const BagConfiguratorContext =
  createContext<BagConfiguratorContextValue | null>(null);

export function BagConfiguratorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, undefined, initialWizardState);

  // Restore a previously started configuration once, on the client.
  useEffect(() => {
    let config = createDefaultBagState();
    let stepIndex = 0;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          config?: unknown;
          stepIndex?: number;
        };
        config = mergeStoredConfig(parsed.config);
        stepIndex = typeof parsed.stepIndex === "number" ? parsed.stepIndex : 0;
      }
    } catch {
      // Corrupted storage — start clean.
    }
    dispatch({ type: "hydrate", config, stepIndex });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ config: state.config, stepIndex: state.stepIndex }),
      );
    } catch {
      // Storage blocked — persistence is best-effort.
    }
  }, [state.config, state.stepIndex, state.hydrated]);

  const step = BAG_CONFIGURATOR_STEPS[state.stepIndex];

  const updateGroup = useCallback(
    <G extends BagConfigGroupKey>(
      group: G,
      values: Partial<BagConfiguratorState[G]>,
    ) => dispatch({ type: "updateGroup", group, values }),
    [],
  );

  const goToStep = useCallback(
    (index: number) => dispatch({ type: "goToStep", stepIndex: index }),
    [],
  );

  const goNext = useCallback(() => {
    const current = BAG_CONFIGURATOR_STEPS[state.stepIndex];
    if (Object.keys(validateBagStep(current, state.config)).length > 0) {
      dispatch({ type: "revealErrors", step: current });
      return;
    }
    dispatch({ type: "goToStep", stepIndex: state.stepIndex + 1 });
  }, [state.stepIndex, state.config]);

  const goBack = useCallback(
    () => dispatch({ type: "goToStep", stepIndex: state.stepIndex - 1 }),
    [state.stepIndex],
  );

  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  const value = useMemo<BagConfiguratorContextValue>(
    () => ({
      config: state.config,
      step,
      stepIndex: state.stepIndex,
      stepCount: BAG_CONFIGURATOR_STEPS.length,
      maxVisitedIndex: state.maxVisitedIndex,
      currentErrors: validateBagStep(step, state.config),
      errorsRevealed: state.revealedErrors.includes(step),
      updateGroup,
      goNext,
      goBack,
      goToStep,
      reset,
    }),
    [state, step, updateGroup, goNext, goBack, goToStep, reset],
  );

  return (
    <BagConfiguratorContext.Provider value={value}>
      {children}
    </BagConfiguratorContext.Provider>
  );
}

export function useBagConfigurator(): BagConfiguratorContextValue {
  const context = useContext(BagConfiguratorContext);
  if (!context) {
    throw new Error(
      "useBagConfigurator must be used inside <BagConfiguratorProvider>.",
    );
  }
  return context;
}
