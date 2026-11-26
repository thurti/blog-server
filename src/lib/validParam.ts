import { NextFunction, Request, Response } from "express";

/**
 * Router param callback that only lets values matching `pattern` through.
 * Non-matching values skip the current route (`next("route")`), the same as
 * an inline route regex like `:slug([\\w-]{1,100})` did before Express 5.
 * @param pattern Anchored regex the whole param value must match.
 * @param transform Optional transform applied before testing. Param values
 *   are already URL-decoded; pass `encodeURIComponent` to test the encoded
 *   form, as the old route regexes did against the raw path.
 */
export const validParam =
  (pattern: RegExp, transform: (value: string) => string = (value) => value) =>
  (req: Request, res: Response, next: NextFunction, value: string): void =>
    pattern.test(transform(value)) ? next() : next("route");
