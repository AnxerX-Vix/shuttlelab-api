import express from 'express';
import {
  getTechniques,
  getTechniqueDetail,
  addTechnique,
  editTechnique,
  removeTechnique
} from '../controllers/techniqueController.js';

const router = express.Router();

// Petakan endpoint CRUD materi teknik ke controller masing-masing
router.get('/', getTechniques);
router.get('/:id', getTechniqueDetail);
router.post('/', addTechnique);
router.put('/:id', editTechnique);
router.delete('/:id', removeTechnique);

export default router;
