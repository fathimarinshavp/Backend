import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import  router from './router.js'
import connection from './Connection.js'

dotenv.config()
const app = express()
app.use(cors())

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use('/api',router)


app.listen (process.env.PORT||3000,()=>{
    console.log("server running");
    
})

connection()






