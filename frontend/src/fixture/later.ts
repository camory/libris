export function later<T>() {
  let arrives: (value: T) => void = () => {};
  let fails: (error: Error) => void = () => {};
  const answer = new Promise<T>((resolve, reject) => {
    arrives = resolve;
    fails = reject;
  });
  return { answer, arrives, fails };
}
