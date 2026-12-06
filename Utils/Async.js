const Async = (fn) => async (req, res, next) => {
    try {
        const data = await fn(req, res, next);
        return data;
    }
    catch (error) {
        console.log(error);
    }
};
export default Async;
//# sourceMappingURL=Async.js.map