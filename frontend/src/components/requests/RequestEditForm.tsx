
import { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Alert,
    CircularProgress,
} from "@mui/material";

import type { Customer } from "../../types/customer";
import type {
    BusinessRequest,
    UpdateRequestDto,
    RequestSource,
    RequestStatus,
} from "../../types/request";

import { customerService } from "../../services/customerService";
import { requestsService } from "../../services/requestsService";

interface RequestEditFormProps {
    open: boolean;
    request: BusinessRequest | null;
    onClose: () => void;
    onUpdated: () => void;
}

export default function RequestEditForm({
    open,
    request,
    onClose,
    onUpdated,
}: RequestEditFormProps) {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customerId, setCustomerId] = useState("");
    const [contactName, setContactName] = useState("");
    const [contactEmail, setContactEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [source, setSource] = useState<RequestSource>("manual");
    const [status, setStatus] = useState<RequestStatus>("new");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !request) return;

        setCustomerId(request.customer_id ?? "");
        setContactName(request.contact_name);
        setContactEmail(request.contact_email ?? "");
        setSubject(request.subject);
        setMessage(request.message);
        setSource(request.source);
        setStatus(request.status);
        setError("");

        customerService.getAll()
            .then(setCustomers)
            .catch(() => setError("Impossibile caricare i clienti."));
    }, [open, request]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!request) return;

        try {
            setLoading(true);
            setError("");

            const data: UpdateRequestDto = {
                customer_id: customerId || null,
                contact_name: contactName,
                contact_email: contactEmail,
                subject,
                message,
                source,
                status,
            };

            await requestsService.update(request.id, data);

            onUpdated();
            onClose();
        } catch (err) {
            console.error("Errore nella modifica della richiesta:", err);
            setError("Impossibile aggiornare la richiesta.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open && !!request} onClose={onClose} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit}>
                <DialogTitle>Modifica richiesta</DialogTitle>

                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        select
                        fullWidth
                        margin="normal"
                        label="Cliente associato"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                    >
                        <MenuItem value="">Nessun cliente</MenuItem>

                        {customers.map((customer) => (
                            <MenuItem key={customer.id} value={customer.id}>
                                {customer.name}
                                {customer.company_name ? ` - ${customer.company_name}` : ""}
                            </MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        fullWidth
                        required
                        margin="normal"
                        label="Nome contatto"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                    />

                    <TextField
                        fullWidth
                        type="email"
                        margin="normal"
                        label="Email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                    />

                    <TextField
                        fullWidth
                        required
                        margin="normal"
                        label="Oggetto"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />

                    <TextField
                        fullWidth
                        required
                        multiline
                        minRows={4}
                        margin="normal"
                        label="Messaggio"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />

                    <TextField
                        select
                        fullWidth
                        margin="normal"
                        label="Provenienza"
                        value={source}
                        onChange={(e) => setSource(e.target.value as RequestSource)}
                    >
                        <MenuItem value="manual">Manuale</MenuItem>
                        <MenuItem value="website">Sito web</MenuItem>
                        <MenuItem value="email">Email</MenuItem>
                        <MenuItem value="phone">Telefono</MenuItem>
                        <MenuItem value="other">Altro</MenuItem>
                    </TextField>

                    <TextField
                        select
                        fullWidth
                        margin="normal"
                        label="Stato"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as RequestStatus)}
                    >
                        <MenuItem value="new">Nuova</MenuItem>
                        <MenuItem value="in_progress">In lavorazione</MenuItem>
                        <MenuItem value="waiting">In attesa</MenuItem>
                        <MenuItem value="converted">Convertita</MenuItem>
                        <MenuItem value="rejected">Rifiutata</MenuItem>
                    </TextField>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={onClose} disabled={loading}>
                        Annulla
                    </Button>

                    <Button type="submit" variant="contained" disabled={loading}>
                        {loading ? <CircularProgress size={22} /> : "Salva modifiche"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
