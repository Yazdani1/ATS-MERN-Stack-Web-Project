import { Router } from 'express';
import { upload, uploadImage } from '../middleware/multerConfig';
import {
  uploadResume,
  getAllResumes,
  getResumeById,
  updateSection,
  renameResume,
  deleteResume,
  downloadResumePdf,
  previewResumePdf,
  checkAtsScore,
  uploadPhoto,
} from '../controllers/resumeController';

const router = Router();

router.post('/upload', upload.single('cv'), uploadResume);
router.post('/:id/photo', uploadImage.single('photo'), uploadPhoto);
router.post('/ats-check', checkAtsScore);
router.get('/', getAllResumes);
router.get('/:id', getResumeById);
router.patch('/:id/section/:sectionName', updateSection);
router.patch('/:id/rename', renameResume);
router.delete('/:id', deleteResume);
router.post('/:id/download', downloadResumePdf);
router.get('/:id/preview', previewResumePdf);

export default router;
