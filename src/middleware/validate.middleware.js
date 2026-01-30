const { BadRequestError } = require("../utils/errors")

function validate(schema){
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
        })

        if(!result.success){
            const message =
                result.error?.issues?.[0]?.message || "Invalid request data"
            throw new BadRequestError(message)
        }

        next();
    }
}

module.exports = validate;