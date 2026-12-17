import { useState } from "react";
import axios from "axios";
import type { CreateCustomerDto } from "../../types/customer";
import { customerService } from "../../services/customerService";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";



interface CustomerFormProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export default function CustumerForm({
    open,
    onClose,
    onCreated,
}: CustomerFormProps) {
    const [form, setForm] = useState<CreateCustomerDto>({
        name: "",
        email: "",
        phone: "",
        company_name: "",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (
        field: keyof CreateCustomerDto,
        value: string
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = async () => {
        if (!form.name.trim()) {
            setError("il nome è obbligatorio");
            return;
        }

        const email = form.email?.trim() ?? "";
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("L'email non è valida.");
            return;
        }
        try {
            setLoading(true);
            setError("");

            await customerService.create({
                ...form,
                name: form.name.trim(),
                email,
            });
            setForm({
                name: "",
                email: "",
                phone: "",
                company_name: "",
                notes: "",
            });

            onCreated();
            onClose();
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Errore durante il salvataggio del cliente");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Nuovo Cliente</DialogTitle>

            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <TextField
                        label="Nome Completo"
                        required
                        fullWidth
                        value={form.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                    />

                    <TextField
                        label="Email"
                        type="email"
                        fullWidth
                        value={form.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                    />

                    <TextField
                        label="Telefono"
                        fullWidth
                        value={form.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                    />

                    <TextField
                        label="Azienda"
                        fullWidth
                        value={form.company_name}
                        onChange={(e) =>
                            handleChange("company_name", e.target.value)
                        }
                    />

                    <TextField
                        label="Note"
                        multiline
                        rows={3}
                        fullWidth
                        value={form.notes}
                        onChange={(e) => handleChange("notes", e.target.value)}
                    />
                </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} disabled={loading}>
                    Annulla
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}>
                    {loading ? "Salvataggio..." : "Salva cliente"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}