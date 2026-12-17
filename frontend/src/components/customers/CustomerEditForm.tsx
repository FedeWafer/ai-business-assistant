
import { useEffect, useState } from "react";
import axios from "axios";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Alert,
    Stack,
} from "@mui/material";

import { customerService } from "../../services/customerService";
import type {
    Customer,
    CreateCustomerDto,
} from "../../types/customer";

interface CustomerEditFormProps {
    open: boolean;
    customer: Customer | null;
    onClose: () => void;
    onUpdated: () => void;
}

export default function CustomerEditForm({
    open,
    customer,
    onClose,
    onUpdated,
}: CustomerEditFormProps) {
    const [form, setForm] = useState<CreateCustomerDto>({
        name: "",
        email: "",
        phone: "",
        company_name: "",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (customer) {
            setForm({
                name: customer.name,
                email: customer.email ?? "",
                phone: customer.phone ?? "",
                company_name: customer.company_name ?? "",
                notes: customer.notes ?? "",
            });
            setError("");
        }
    }, [customer, open]);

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
        if (!customer || !form.name.trim()) {
            setError("Il nome è obbligatorio.");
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

            await customerService.update(customer.id, {
                ...form,
                name: form.name.trim(),
                email,
            });

            onUpdated();
            onClose();
        } catch (err) {
            console.error(err);
            if (axios.isAxiosError(err) && err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Errore durante la modifica del cliente.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Modifica cliente</DialogTitle>

            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <TextField
                        label="Nome completo"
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
                    disabled={loading || !customer}
                >
                    {loading ? "Salvataggio..." : "Salva modifiche"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
