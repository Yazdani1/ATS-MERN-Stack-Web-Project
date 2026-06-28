import { FC, useState } from 'react';
import {
	Card,
	CardContent,
	Typography,
	Button,
	Box,
	TextField,
	Grid,
	Accordion,
	AccordionSummary,
	AccordionDetails,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { v4 as uuidv4 } from 'uuid';
import { EducationEntry } from '@/types/resume';
import { useAutoSave } from '@/hooks/useAutoSave';

interface EducationEditorProps {
	data: EducationEntry[];
	onSave: (data: EducationEntry[]) => Promise<void>;
	saveToken: number;
	onSavingChange: (saving: boolean) => void;
}

const emptyEntry = (): EducationEntry => ({
	id: uuidv4(),
	degree: '',
	institution: '',
	location: '',
	startDate: '',
	endDate: '',
});

const EducationEditor: FC<EducationEditorProps> = ({
	data,
	onSave,
	saveToken,
	onSavingChange,
}) => {
	const [entries, setEntries] = useState<EducationEntry[]>(
		data.length ? data : [emptyEntry()],
	);
	const [saving, setSaving] = useState(false);

	useAutoSave(entries, onSave, saveToken, onSavingChange);

	const update = (id: string, field: keyof EducationEntry, val: string) =>
		setEntries((prev) =>
			prev.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
		);

	const handleSave = async () => {
		setSaving(true);
		onSavingChange(true);
		try {
			await onSave(entries);
		} finally {
			setSaving(false);
			onSavingChange(false);
		}
	};

	return (
		<Card sx={{ mb: 2 }}>
			<CardContent>
				<Typography variant='h6' sx={{ fontWeight: 600, mb: 2 }}>
					Education
				</Typography>

				{entries.map((entry, idx) => (
					<Accordion
						key={entry.id}
						defaultExpanded={idx === 0}
						sx={{
							mb: 1,
							'&:before': { display: 'none' },
							border: '1px solid #e5e7eb',
							boxShadow: 'none',
							borderRadius: '8px !important',
						}}
					>
						<AccordionSummary expandIcon={<ExpandMoreIcon />}>
							<Typography sx={{ fontWeight: 600 }}>
								{entry.degree || `Education ${idx + 1}`}
							</Typography>
							{entry.institution && (
								<Typography color='text.secondary' sx={{ ml: 1 }}>
									— {entry.institution}
								</Typography>
							)}
						</AccordionSummary>
						<AccordionDetails>
							<Grid container spacing={2}>
								<Grid size={{ xs: 12 }}>
									<TextField
										fullWidth
										size='small'
										label='Degree'
										value={entry.degree}
										onChange={(e) => update(entry.id, 'degree', e.target.value)}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										size='small'
										label='Institution'
										value={entry.institution}
										onChange={(e) =>
											update(entry.id, 'institution', e.target.value)
										}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										size='small'
										label='Location'
										value={entry.location}
										onChange={(e) =>
											update(entry.id, 'location', e.target.value)
										}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										size='small'
										label='Start Date'
										value={entry.startDate}
										onChange={(e) =>
											update(entry.id, 'startDate', e.target.value)
										}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										size='small'
										label='End Date'
										value={entry.endDate}
										onChange={(e) =>
											update(entry.id, 'endDate', e.target.value)
										}
									/>
								</Grid>
							</Grid>
							<Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
								<Button
									size='small'
									color='error'
									startIcon={<DeleteIcon />}
									onClick={() =>
										setEntries((p) => p.filter((e) => e.id !== entry.id))
									}
									disabled={entries.length <= 1}
								>
									Remove
								</Button>
							</Box>
						</AccordionDetails>
					</Accordion>
				))}

				<Button
					startIcon={<AddIcon />}
					onClick={() => setEntries((p) => [...p, emptyEntry()])}
					sx={{ mt: 1 }}
				>
					Add Education
				</Button>
				<Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
					<Button
						variant='contained'
						startIcon={<SaveIcon />}
						onClick={handleSave}
						disabled={saving}
					>
						{saving ? 'Saving…' : 'Save Education'}
					</Button>
				</Box>
			</CardContent>
		</Card>
	);
};

export default EducationEditor;
