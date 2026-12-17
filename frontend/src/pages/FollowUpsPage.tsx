import { useEffect, useState } from "react";
import type { FollowUp } from "../types/followUp";
import followUpService from "../services/followUpService";
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, TextField, Typography } from "@mui/material";
import type { BusinessRequest } from "../types/request";
import { requestsService } from "../services/requestsService";
import { CheckCircleOutlined, DeleteOutlined } from "@mui/icons-material";
import EditIcon from "@mui/icons-material/Edit";


const statusLabels = {
    pending: "In attesa",
    completed: "Completato",
    cancelled: "Annullato",
};

const FollowUpsPage = () => {
    const [followUps, setFollowUps] = useState<FollowUp[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requests, setRequests] = useState<BusinessRequest[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingFollowUpId, setEditingFollowUpId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        request_id: "",
        title: "",
        description: "",
        due_at: "",
    })




    useEffect(() => {
        const loadFollowUps = async () => {
            try {
                const [followUpsData, requestsData] = await Promise.all([
                    followUpService.getAll(),
                    requestsService.getAll(),
                ]);

                setFollowUps(followUpsData);
                setRequests(requestsData);
            } catch {
                setError("Errore durante il caricamento dei dati");
            } finally {
                setLoading(false);
            }
        };

        loadFollowUps();
    }, []);


    const handleCreate = async () => {
        try {
            await followUpService.create({
                ...formData,
                due_at: new Date(formData.due_at).toISOString(),
            });
            const updatedFollowUps = await followUpService.getAll();
            setFollowUps(updatedFollowUps);

            setFormData({
                request_id: "",
                title: "",
                description: "",
                due_at: "",
            });

            setOpenDialog(false);
            setError("")
        } catch {
            setError("Errore durante il caricamento dei promemoria")
        }
    };


    const handleComplete = async (id: string) => {
        try {
            await followUpService.update(id, {
                status: "completed",
            });

            const updatedFollowUps = await followUpService.getAll();
            setFollowUps(updatedFollowUps);
        } catch {
            setError("Errore durante il completamento del promemoria")
        }
    };

    const handleUpdate = async () => {
        if(!editingFollowUpId) return;

        try {
            await followUpService.update(editingFollowUpId, {
                title: formData.title,
                description: formData.description,
                due_at: new Date(formData.due_at).toISOString(),
            });

            const updatedFollowUps = await followUpService.getAll();
            setFollowUps(updatedFollowUps);

            setEditingFollowUpId(null);
            setFormData({
                request_id: "",
                title: "",
                description: "",
                due_at: "",
            });

            setOpenDialog(false);
            setError("")
        } catch {
            setError("Errore durante la modifica del promemoria")
        }
    };

    const handleOpenEdit = (followUp: FollowUp) => {
        setEditingFollowUpId(followUp.id);

        setFormData({
            request_id: followUp.request_id,
            title: followUp.title,
            description: followUp.description ?? "",
            due_at: new Date(followUp.due_at)
                .toISOString()
                .slice(0, 16),
        });

        setOpenDialog(true)
    };


    const handleDelete = async (id: string) => {
        const confirm = window.confirm(
            "Sei sicuro di voler eliminare questo promemoria?"
        );
        if(!confirm) return;
        
        try {
            await followUpService.delete(id);
             setFollowUps((previous) => 
            previous.filter((followUp) => followUp.id !== id)
            );
        } catch {
            setError("Errore durante l'eliminazione del promemoria.")
        }
    };



    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                }}
            >
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Promemoria
                </Typography>

                <Button
                    variant="contained"
                    onClick={() => setOpenDialog(true)}
                >
                    Nuovo promemoria
                </Button>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            {!error && followUps.length === 0 && (
                <Alert severity="info">
                    Non ci sono promemoria al momento.
                </Alert>
            )}

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {followUps.map((followUp) => (
                    <Paper key={followUp.id} sx={{ p: 2 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                            <Box>
                                <Typography variant="h6">
                                    {followUp.title}
                                </Typography>

                                <Typography color="text.secondary">
                                    {followUp.description || "Nessuna descrizione"}
                                </Typography>

                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    Scadenza:{" "}
                                    {new Date(followUp.due_at).toLocaleString("it-IT")}
                                </Typography>

                                <Typography variant="caption" color="text.secondary">
                                    Richiesta: {followUp.request_id}
                                </Typography>
                            </Box>

                            <Chip
                                label={statusLabels[followUp.status]}
                                color={
                                    followUp.status === "completed"
                                        ? "success"
                                        : followUp.status === "cancelled"
                                            ? "default"
                                            : "warning"
                                }
                            />
                            {followUp.status === "pending" && (
                                <Button
                                    size="small"
                                    color="success"
                                    startIcon={<CheckCircleOutlined />}
                                    onClick={() => handleComplete(followUp.id)}>
                                        Completa
                                    </Button>
                            )}

                            <Button
                                size="small"
                                color="primary"
                                startIcon={<EditIcon/>}
                                onClick={() => handleOpenEdit(followUp)}>
                                Modifica
                            </Button>
                            <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteOutlined />}
                            onClick={() => handleDelete(followUp.id)}>
                                Elimina
                            </Button>
                        </Box>
                    </Paper>
                ))}
            </Box>
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Nuovo promemoria</DialogTitle>

                <DialogContent>
                    <TextField
                        select
                        fullWidth
                        label="Richiesta commerciale"
                        margin="normal"
                        value={formData.request_id}
                        onChange={(e) =>
                            setFormData({ ...formData, request_id: e.target.value })
                        }
                    >
                        {requests.map((request) => (
                            <MenuItem key={request.id} value={request.id}>
                                {request.subject} - {request.contact_name}
                            </MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        fullWidth
                        label="Titolo"
                        margin="normal"
                        value={formData.title}
                        onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                        }
                    />

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Descrizione"
                        margin="normal"
                        value={formData.description}
                        onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                        }
                    />

                    <TextField
                        fullWidth
                        type="datetime-local"
                        label="Data e ora"
                        margin="normal"
                        slotProps={{ inputLabel: { shrink: true } }}
                        value={formData.due_at}
                        onChange={(e) =>
                            setFormData({ ...formData, due_at: e.target.value })
                        }
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>
                        Annulla
                    </Button>

                    <Button
                        variant="contained"
                        onClick={editingFollowUpId ? handleUpdate : handleCreate}
                        disabled={
                            !formData.request_id ||
                            !formData.title.trim() ||
                            !formData.due_at
                        }
                    >
                        {editingFollowUpId ? "Salva modifiche" : "Salva promemoria"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
};

export default FollowUpsPage;