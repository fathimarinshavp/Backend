


import jwt from "jsonwebtoken";

export const auth = async (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).send({
                msg: "Token missing"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_KEY
        );

        req.user = decoded;

        next();

    } catch (error) {

        console.log(error);

        return res.status(403).send({
            msg: "Invalid token"
        });

    }
};

