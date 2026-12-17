import React, { useEffect, useState } from "react";
import type { Customer } from "../../types/customer";
import type { CreateRequestDto, RequestSource, RequestStatus } from "../../types/request";
import { customerService } from "../../services/customerService";
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, TextField, type SelectChangeEvent } from "@mui/material";
import { requestsService } from "../../services/requestsService";




interface RequestFormProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export default function RequestForm({
    open,
    onClose,
    onCreated,
}: RequestFormProps) {
    const [customers, setCustomers] = useState<Customer[]> ([])
    const [customerid, setCustomerId] = useState("")
    const [contactName, setContactName] = useState("")
    const [contactEmail, setContactEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [source, setSource] = useState<RequestSource>("manual");
    const [status, setStatus] = useState<RequestStatus>("new");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() =>  {
        if (!open) return;

        customerService.getAll()
        .then(setCustomers)
        .catch(() => setError("Impossibile caricare i clienti"));
    }, [open]);

    function handleCustomerChange(event: SelectChangeEvent) {
        const id = event.target.value;
        setCustomerId(id);

        const customer = customers.find((item) => item.id === id )

        if (customer) {
            setContactEmail(customer.email ?? "");
            setContactName(customer.name);
        } 
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try{
            setLoading(true);
            setError("");

            const data: CreateRequestDto = {
                customer_id: customerid || null,
                contact_name: contactName,
                contact_email: contactEmail,
                subject,
                message,
                source,
                status,
            };

            await requestsService.create(data);

            setCustomerId("");
            setContactName("");
            setContactEmail("");
            setSubject("");
            setMessage("");
            setSource("manual");
            setStatus("new");

            onCreated();
            onClose();
        } catch (err) {
            console.error("Errore nella creazione della richiesta:", err);
            setError("Impossibile salvare la richiesta. Controlla i dati inseriti.");
        } finally {
            setLoading(false);
        }
    }


    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit}>
                <DialogTitle>Nuova richiesta commerciale</DialogTitle>

                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <FormControl fullWidth margin="normal">
                        <InputLabel>Cliente associato</InputLabel>
                        <Select
                            value={customerid}
                            label="Cliente associato"
                            onChange={handleCustomerChange}
                        >
                            <MenuItem value="">Nessun cliente</MenuItem>
                            {customers.map((customer) => (
                                <MenuItem key={customer.id} value={customer.id}>
                                    {customer.name}
                                    {customer.company_name ? ` - ${customer.company_name}` : ""}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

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
                        margin="normal"
                        type="email"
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
                        {loading ? <CircularProgress size={22} /> : "Salva richiesta"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
 
}