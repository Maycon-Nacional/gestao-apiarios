import { Router } from 'express'
import { login, cadastrarUsuario } from '../controllers/authController.js'

const router = Router()

router.post('/login', login)
router.post('/usuarios', cadastrarUsuario)

export default router
