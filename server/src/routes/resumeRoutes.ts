import { Router } from 'express';
import { upload } from '../middleware/multerConfig';
import {
  uploadResume,
  getAllResumes,
  getResumeById,
  updateSection,
  deleteResume,
  downloadResumePdf,
  previewResumePdf,
} from '../controllers/resumeController';

const router = Router();

router.post('/upload', upload.single('cv'), uploadResume);
router.get('/', getAllResumes);
router.get('/:id', getResumeById);
router.patch('/:id/section/:sectionName', updateSection);
router.delete('/:id', deleteResume);
router.post('/:id/download', downloadResumePdf);
router.get('/:id/preview', previewResumePdf);

export default router;
