import { FC, useState } from 'react';
import {
	Card,
	CardContent,
	Typography,
	Button,
	Box,
	TextField,
	Grid,
	IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { v4 as uuidv4 } from 'uuid';
import { WorkCertificate } from '@/types/resume';
import { useAutoSave } from '@/hooks/useAutoSave';

interface CertificatesEditorProps {
	data: WorkCertificate[];
	onSave: (data: WorkCertificate[]) => Promise<void>;
	saveToken: number;
	onSavingChange: (saving: boolean) => void;
}

const CertificatesEditor: FC<CertificatesEditorProps> = ({
	data,
	onSave,
	saveToken,
	onSavingChange,
}) => {
	const [certs, setCerts] = useState<WorkCertificate[]>(data);
	const [saving, setSaving] = useState(false);

	useAutoSave(certs, onSave, saveToken, onSavingChange);

	const update = (id: string, field: keyof WorkCertificate, val: string) =>
		setCerts((prev) =>
			prev.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
		);

	const handleSave = async () => {
		setSaving(true);
		onSavingChange(true);
		try {
			await onSave(certs);
		} finally {
			setSaving(false);
			onSavingChange(false);
		}
	};

	return (
		<Card sx={{ mb: 2 }}>
			<CardContent>
				<Typography variant='h6' sx={{ fontWeight: 600, mb: 2 }}>
					Reference Letter
				</Typography>

				{certs.map((cert) => (
					<Box key={cert.id} sx={{ mb: 1.5 }}>
						<Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
							<Grid size={{ xs: 12, sm: 4 }}>
								<TextField
									fullWidth
									size='small'
									label='Company'
									value={cert.company}
									onChange={(e) => update(cert.id, 'company', e.target.value)}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 7 }}>
								<TextField
									fullWidth
									size='small'
									label='Certificate URL'
									value={cert.certificateUrl}
									onChange={(e) =>
										update(cert.id, 'certificateUrl', e.target.value)
									}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 1 }}>
								<IconButton
									size='small'
									color='error'
									onClick={() =>
										setCerts((p) => p.filter((c) => c.id !== cert.id))
									}
								>
									<DeleteIcon fontSize='small' />
								</IconButton>
							</Grid>
						</Grid>
					</Box>
				))}

				<Button
					startIcon={<AddIcon />}
					size='small'
					onClick={() =>
						setCerts((p) => [
							...p,
							{ id: uuidv4(), company: '', certificateUrl: '' },
						])
					}
				>
					Add Reference
				</Button>
				<Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
					<Button
						variant='contained'
						startIcon={<SaveIcon />}
						onClick={handleSave}
						disabled={saving}
					>
						{saving ? 'Saving…' : 'Save References'}
					</Button>
				</Box>
			</CardContent>
		</Card>
	);
};

export default CertificatesEditor;
