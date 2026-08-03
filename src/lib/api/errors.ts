/* -------------------------------------------------------------------------- */
/*  API errors                                                                */
/*                                                                            */
/*  Every failure the API can produce is one of these codes. Messages are in  */
/*  Polish because the client renders them directly. Isomorphic on purpose:   */
/*  the browser-side API client narrows on `ApiErrorCode` too.                */
/* -------------------------------------------------------------------------- */

export const API_ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "INVALID_CREDENTIALS",
  "EMAIL_TAKEN",
  "TOKEN_INVALID",
  "TOKEN_EXPIRED",
  "INSUFFICIENT_STOCK",
  "PRODUCT_NOT_PURCHASABLE",
  "CART_EMPTY",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/** Per-field messages, keyed by dotted path, e.g. `customer.email`. */
export type FieldErrors = Record<string, string>;

export type ApiErrorBody = {
  code: ApiErrorCode;
  message: string;
  fields?: FieldErrors;
};

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fields?: FieldErrors;

  constructor(
    code: ApiErrorCode,
    message: string,
    status: number,
    fields?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }

  toBody(): ApiErrorBody {
    return { code: this.code, message: this.message, ...(this.fields && { fields: this.fields }) };
  }
}

/* -------------------------------------------------------------------------- */
/*  Constructors — one per situation, so status codes stay consistent         */
/* -------------------------------------------------------------------------- */

export const apiErrors = {
  validation: (message = "Dane w formularzu są nieprawidłowe.", fields?: FieldErrors) =>
    new ApiError("VALIDATION_ERROR", message, 400, fields),

  unauthorized: (message = "Musisz być zalogowany, aby wykonać tę operację.") =>
    new ApiError("UNAUTHORIZED", message, 401),

  forbidden: (message = "Nie masz dostępu do tego zasobu.") =>
    new ApiError("FORBIDDEN", message, 403),

  notFound: (message = "Nie znaleziono zasobu.") =>
    new ApiError("NOT_FOUND", message, 404),

  conflict: (message: string) => new ApiError("CONFLICT", message, 409),

  invalidCredentials: (message = "Nieprawidłowy e-mail lub hasło.") =>
    new ApiError("INVALID_CREDENTIALS", message, 401),

  emailTaken: (message = "Konto z tym adresem e-mail już istnieje.") =>
    new ApiError("EMAIL_TAKEN", message, 409, { email: message }),

  tokenInvalid: (message = "Link jest nieprawidłowy lub został już wykorzystany.") =>
    new ApiError("TOKEN_INVALID", message, 400),

  tokenExpired: (message = "Link wygasł. Poproś o nowy.") =>
    new ApiError("TOKEN_EXPIRED", message, 400),

  insufficientStock: (message: string) =>
    new ApiError("INSUFFICIENT_STOCK", message, 409),

  notPurchasable: (
    message = "Ten produkt wyceniamy indywidualnie — skorzystaj z formularza zapytania o wycenę.",
  ) => new ApiError("PRODUCT_NOT_PURCHASABLE", message, 400),

  cartEmpty: (message = "Twój koszyk jest pusty.") =>
    new ApiError("CART_EMPTY", message, 400),

  rateLimited: (message = "Zbyt wiele prób. Spróbuj ponownie za kilka minut.") =>
    new ApiError("RATE_LIMITED", message, 429),

  internal: (message = "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.") =>
    new ApiError("INTERNAL_ERROR", message, 500),
};
