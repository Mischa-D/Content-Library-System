export type Validator = (value: any) => undefined | string;

export const Combined =
  (...validators: Validator[]): Validator =>
  (value: any) => {
    let result: undefined | string;
    for (let validate of validators) {
      result = result ?? validate(value);
      if (result) break;
    }

    return result;
  };
