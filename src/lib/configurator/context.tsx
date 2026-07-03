"use client";

/* -------------------------------------------------------------------------- */
/*  Ring configurator — state context                                         */
/*                                                                            */
/*  A reducer holds the whole RingConfiguratorState plus the wizard position; */
/*  both are persisted to localStorage so an abandoned configuration is       */
/*  restored on return. Steps read and write through `useConfigurator()`.     */
/* -------------------------------------------------------------------------- */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

import { createDefaultState, normalizeState } from "./defaults";
import { validateStep } from "./validation";
import {
  CONFIGURATOR_STEPS,
  type ConfigGroupKey,
  type ConfiguratorStepId,
  type RingConfiguratorState,
  type StepErrors,
} from "./types";

const STORAGE_KEY = "ring-sport:configurator:v1";

type WizardState = {
  config: RingConfiguratorState;
  stepIndex: number;
  /** Highest step reached — the stepper allows free jumps up to here. */
  maxVisitedIndex: number;
  /** Steps whose errors are shown (the user tried to leave them invalid). */
  revealedErrors: ConfiguratorStepId[];
  hydrated: boolean;
};

type WizardAction =
  | {
      type: "updateGroup";
      group: ConfigGroupKey;
      values: Partial<RingConfiguratorState[ConfigGroupKey]>;
    }
  | { type: "goToStep"; stepIndex: number }
  | { type: "revealErrors"; step: ConfiguratorStepId }
  | { type: "hydrate"; config: RingConfiguratorState; stepIndex: number }
  | { type: "reset" };

function initialWizardState(): WizardState {
  return {
    config: createDefaultState(),
    stepIndex: 0,
    maxVisitedIndex: 0,
    revealedErrors: [],
    hydrated: false,
  };
}

function clampStep(index: number): number {
  return Math.min(Math.max(index, 0), CONFIGURATOR_STEPS.length - 1);
}

function reducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "updateGroup":
      return {
        ...state,
        config: normalizeState({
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
        config: normalizeState(action.config),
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
function mergeStoredConfig(stored: unknown): RingConfiguratorState {
  const defaults = createDefaultState();
  if (typeof stored !== "object" || stored === null) return defaults;
  const partial = stored as Partial<Record<ConfigGroupKey, object>>;
  return (Object.keys(defaults) as ConfigGroupKey[]).reduce(
    (config, group) => ({
      ...config,
      [group]: { ...defaults[group], ...(partial[group] ?? {}) },
    }),
    defaults,
  );
}

type ConfiguratorContextValue = {
  config: RingConfiguratorState;
  step: ConfiguratorStepId;
  stepIndex: number;
  stepCount: number;
  maxVisitedIndex: number;
  /** Errors of the current step; empty object when the step is valid. */
  currentErrors: StepErrors;
  /** Only show errors after the user tried to leave an invalid step. */
  errorsRevealed: boolean;
  updateGroup: <G extends ConfigGroupKey>(
    group: G,
    values: Partial<RingConfiguratorState[G]>,
  ) => void;
  goNext: () => void;
  goBack: () => void;
  goToStep: (index: number) => void;
  reset: () => void;
};

const ConfiguratorContext = createContext<ConfiguratorContextValue | null>(
  null,
);

export function ConfiguratorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, undefined, initialWizardState);

  // Restore a previously started configuration once, on the client.
  useEffect(() => {
    let config = createDefaultState();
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

  const step = CONFIGURATOR_STEPS[state.stepIndex];

  const updateGroup = useCallback(
    <G extends ConfigGroupKey>(
      group: G,
      values: Partial<RingConfiguratorState[G]>,
    ) => dispatch({ type: "updateGroup", group, values }),
    [],
  );

  const goToStep = useCallback(
    (index: number) => dispatch({ type: "goToStep", stepIndex: index }),
    [],
  );

  const goNext = useCallback(() => {
    const current = CONFIGURATOR_STEPS[state.stepIndex];
    if (Object.keys(validateStep(current, state.config)).length > 0) {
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

  const value = useMemo<ConfiguratorContextValue>(
    () => ({
      config: state.config,
      step,
      stepIndex: state.stepIndex,
      stepCount: CONFIGURATOR_STEPS.length,
      maxVisitedIndex: state.maxVisitedIndex,
      currentErrors: validateStep(step, state.config),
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
    <ConfiguratorContext.Provider value={value}>
      {children}
    </ConfiguratorContext.Provider>
  );
}

export function useConfigurator(): ConfiguratorContextValue {
  const context = useContext(ConfiguratorContext);
  if (!context) {
    throw new Error(
      "useConfigurator must be used inside <ConfiguratorProvider>.",
    );
  }
  return context;
}
