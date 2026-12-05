const Async = (fn: any) => async (req: any, res: any, next: any) => {
  try {
    const data = await fn(req, res, next);
    return data;
  } catch (error) {
    console.log(error);
  }
};
export default Async;
