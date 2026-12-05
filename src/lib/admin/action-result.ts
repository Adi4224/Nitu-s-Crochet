/*
  Every admin Server Action returns this shape, so forms can show a clear
  success message, a general error, or an error next to a specific field.
*/
export type ActionResult = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  /**
   * What was submitted. React 19 clears a form after its action runs, so on
   * a validation error the form refills itself from these values.
   */
  values?: Record<string, string>;
};

export const initialActionResult: ActionResult = { ok: false, message: "" };

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres error code for "this value must be unique and already exists". */
export const UNIQUE_VIOLATION = "23505";
