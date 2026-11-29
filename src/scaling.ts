/**
 * Supported scalar representations; availability is supplied by each reader.
 */
export type Scaling =
    | "amplitude"
    | "real"
    | "imaginary"
    | "phase"
    | "power"
    | "log-power"
    | "relative-power"
    | "rcs"
    | "rcs-db"
    | "sigma-zero"
    | "sigma-zero-db"
    | "beta-zero"
    | "beta-zero-db"
    | "gamma-zero"
    | "gamma-zero-db";
