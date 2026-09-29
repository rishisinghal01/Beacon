import {body, validationResult} from "express-validator";

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};
export const registerValidation = [
    body("username").isString().isLength({ min: 2, max: 30 }).withMessage("Username must be between 2 and 30 characters long"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    validate
];


export const loginValidtion=[
    body("username").optional().isString().isLength({ min: 2, max: 30 }).withMessage("Username must be between 2 and 30 characters long"),
    body("email").optional().isEmail().withMessage("Please provide a valid email"),
    body().custom(({ username, email }) => {
        if (!username && !email) {
            throw new Error("Username or email is required");
        }
        return true;
    }),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    validate
]

