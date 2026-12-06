import { useCallback, useEffect, useState } from 'react';

export interface UseAssistantFormOptions<T extends Record<string, unknown>> {
  initialValues?: Record<string, unknown>;
  buildInitialState: (prefill?: Record<string, unknown>) => T;
  validate: (values: T) => Partial<Record<keyof T & string, string>>;
  buildPayload: (values: T) => Record<string, unknown>;
  fieldErrors?: Record<string, string>;
  onSubmit: (formData: Record<string, unknown>) => void;
}

export function useAssistantFormState<T extends Record<string, unknown>>({
  initialValues,
  buildInitialState,
  validate,
  buildPayload,
  fieldErrors,
  onSubmit,
}: UseAssistantFormOptions<T>) {
  const [values, setValues] = useState<T>(() => buildInitialState(initialValues));
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(buildInitialState(initialValues));
    setLocalErrors({});
  }, [initialValues, buildInitialState]);

  const mergedErrors: Record<string, string> = {
    ...(fieldErrors ?? {}),
    ...localErrors,
  };

  const setFieldValue = useCallback(<K extends keyof T & string>(field: K, nextValue: T[K]) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setLocalErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }, []);

  const handleBlur = useCallback(
    (field: keyof T & string) => {
      const nextErrors = validate(values);
      setLocalErrors((prev) => {
        const msg = nextErrors[field];
        if (!msg) {
          if (!prev[field]) return prev;
          const copy = { ...prev };
          delete copy[field];
          return copy;
        }
        return { ...prev, [field]: msg };
      });
    },
    [validate, values]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const nextErrors = validate(values);
      const cleanErrors: Record<string, string> = {};
      for (const [key, msg] of Object.entries(nextErrors)) {
        if (msg) cleanErrors[key] = msg;
      }
      if (Object.keys(cleanErrors).length > 0) {
        setLocalErrors(cleanErrors);
        return;
      }
      setLocalErrors({});
      onSubmit(buildPayload(values));
    },
    [validate, values, buildPayload, onSubmit]
  );

  return {
    values,
    errors: mergedErrors,
    setFieldValue,
    handleBlur,
    handleSubmit,
  };
}
