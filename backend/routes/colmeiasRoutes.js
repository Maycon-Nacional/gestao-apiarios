import { Router } from 'express'
import { listar, buscarPorId, cadastrar, atualizar, excluir } from '../controllers/colmeiasController.js'

const router = Router()

router.get('/', listar) // filtros: ?identificacao=&apiario_id=&rainha_presente=
router.get('/:id', buscarPorId)
router.post('/', cadastrar)
router.put('/:id', atualizar)
router.delete('/:id', excluir)

export default router
