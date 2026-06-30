import dotenv from 'dotenv'
import pkg from 'jsonwebtoken'


dotenv.config()

export async function admin(req,res,next) {

    try {
        const key = req.headers.authorization
        if(req.user.role !== 'admin'){
            return res.status(500).send({msg:"admin acces only"})
        }
        next()
    } catch (error) {
        res.status(401).send({msg:"error"})
    }

}



