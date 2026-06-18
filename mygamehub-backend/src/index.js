import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import 'dotenv/config'
import routes from './routes/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/games', express.static(path.join(__dirname, '../public/games')))
app.use('/covers', express.static(path.join(__dirname, '../public/covers')))
app.use('/api', routes)

app.get('/', (req, res) => res.json({ msg: 'MyGameHub API服务运行中', version: '1.0.0' }))

app.listen(PORT, '0.0.0.0', () => console.log(`🚀 API服务已启动: http://0.0.0.0:${PORT}`))
