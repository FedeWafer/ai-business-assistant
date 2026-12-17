
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Paper,
    Typography,
} from "@mui/material";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useEffect, useState } from "react";

import type { BusinessRequest } from "../../types/request";
import type { RequestAnalysis } from "../../types/requestAnalysis";
import { requestsService } from "../../services/requestsService";

interface RequestDetailsProps {
    open: boolean;
    request: BusinessRequest | null;
    onClose: () => void;
}

const statusLabels: Record<string, string> = {
    new: "Nuova",
    in_progress: "In lavorazione",
    waiting: "In attesa",
    converted: "Convertita",
    rejected: "Rifiutata",
};

const sourceLabels: Record<string, string> = {
    manual: "Manuale",
    website: "Sito web",
    email: "Email",
    phone: "Telefono",
    other: "Altro",
};

const priorityLabels: Record<string, string> = {
    low: "Bassa",
    medium: "Media",
    high: "Alta",
    urgent: "Urgente",
};

interface AnalysisContentProps {
    analysis: RequestAnalysis;
}

function AnalysisContent({ analysis }: AnalysisContentProps) {
    return (
        <Box>
            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                    Categoria
                </Typography>
                <Typography>{analysis.category}</Typography>
            </Box>

            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                    Priorità
                </Typography>
                <Box>
                    <Chip
                        label={priorityLabels[analysis.priority] ?? analysis.priority}
                        color={
                            analysis.priority === "urgent"
                                ? "error"
                                : analysis.priority === "high"
                                    ? "warning"
                                    : analysis.priority === "medium"
                                        ? "info"
                                        : "success"
                        }
                        size="small"
                    />
                </Box>
            </Box>

            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                    Riepilogo
                </Typography>
                <Typography>{analysis.summary}</Typography>
            </Box>

            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                    Intento
                </Typography>
                <Typography>{analysis.intent}</Typography>
            </Box>

            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                    Informazioni mancanti
                </Typography>

                {analysis.missing_information.length > 0 ? (
                    analysis.missing_information.map((item, index) => (
                        <Typography key={index} variant="body2">
                            • {item}
                        </Typography>
                    ))
                ) : (
                    <Typography>
                        Nessuna informazione mancante.
                    </Typography>
                )}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Risposta suggerita
            </Typography>

            <Typography
                sx={{
                    whiteSpace: "pre-wrap",
                    mt: 1,
                    p: 1.5,
                    bgcolor: "action.hover",
                    borderRadius: 1,
                }}
            >
                {analysis.suggested_reply}
            </Typography>

            <Button
                sx={{ mt: 2 }}
                variant="outlined"
                size="small"
                onClick={() =>
                    void navigator.clipboard.writeText(
                        analysis.suggested_reply
                    )
                }
            >
                Copia risposta
            </Button>

            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1, display: "block" }}
            >
                Questa è una bozza generata automaticamente.
                Verificala prima di inviarla al cliente.
            </Typography>
        </Box>
    );
}

export default function RequestDetails({
    open,
    request,
    onClose,
}: RequestDetailsProps) {
    const [analyses, setAnalyses] = useState<RequestAnalysis[]>([]);
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !request) return;

        let active = true;

        async function loadAnalyses() {
            try {
                setLoading(true);
                setError("");
                setAnalyses([]);

                const data = await requestsService.getAnalyses(request!.id);

                if (active) {
                    setAnalyses(
                        [...data].sort(
                            (a, b) =>
                                new Date(b.created_at).getTime() -
                                new Date(a.created_at).getTime()
                        )
                    );
                }
            } catch {
                if (active) {
                    setError(
                        "Impossibile recuperare le analisi precedenti."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadAnalyses();

        return () => {
            active = false;
        };
    }, [open, request]);

    if (!request) return null;

    const handleAnalyze = async () => {
        try {
            setAnalyzing(true);
            setError("");

            const analysis = await requestsService.analyze(request.id);

            setAnalyses((previous) => [
                analysis,
                ...previous,
            ]);
        } catch {
            setError("Errore durante l'analisi AI. Riprova.");
        } finally {
            setAnalyzing(false);
        }
    };

    const latestAnalysis = analyses[0];
    const previousAnalyses = analyses.slice(1);

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Dettagli richiesta</DialogTitle>

            <DialogContent>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        py: 1,
                    }}
                >
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Oggetto
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {request.subject}
                        </Typography>
                    </Box>

                    <Divider />

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Nome contatto
                        </Typography>
                        <Typography>{request.contact_name}</Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Email
                        </Typography>
                        <Typography>
                            {request.contact_email || "Non specificata"}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Cliente associato
                        </Typography>
                        <Typography>
                            {request.customer_id
                                ? "Cliente associato al CRM"
                                : "Nessun cliente associato"}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Provenienza
                        </Typography>
                        <Typography>
                            {sourceLabels[request.source] ?? request.source}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Stato
                        </Typography>
                        <Box>
                            <Chip
                                label={
                                    statusLabels[request.status] ??
                                    request.status
                                }
                                size="small"
                                color="primary"
                            />
                        </Box>
                    </Box>

                    <Divider />

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Messaggio
                        </Typography>
                        <Typography sx={{ whiteSpace: "pre-wrap", mt: 1 }}>
                            {request.message}
                        </Typography>
                    </Box>

                    <Divider />

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Data creazione
                        </Typography>
                        <Typography>
                            {new Date(request.created_at).toLocaleString("it-IT")}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Ultimo aggiornamento
                        </Typography>
                        <Typography>
                            {new Date(request.updated_at).toLocaleString("it-IT")}
                        </Typography>
                    </Box>

                    <Divider />

                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Assistente AI
                    </Typography>

                    <Button
                        variant="contained"
                        onClick={handleAnalyze}
                        disabled={analyzing}
                    >
                        {analyzing ? (
                            <>
                                <CircularProgress
                                    size={20}
                                    color="inherit"
                                    sx={{ mr: 1 }}
                                />
                                Analisi in corso...
                            </>
                        ) : (
                            "Analizza con AI"
                        )}
                    </Button>

                    {error && <Alert severity="error">{error}</Alert>}

                    {loading && (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                            }}
                        >
                            <CircularProgress size={25} />
                        </Box>
                    )}

                    {!loading && !latestAnalysis && (
                        <Alert severity="info">
                            Non sono ancora presenti analisi AI per questa richiesta.
                        </Alert>
                    )}

                    {latestAnalysis && (
                        <Box>
                            <Paper variant="outlined" sx={{ p: 2 }}>
                                <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: 700 }}
                                >
                                    Ultima analisi
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {new Date(
                                        latestAnalysis.created_at
                                    ).toLocaleString("it-IT")}
                                </Typography>

                                <AnalysisContent analysis={latestAnalysis} />
                            </Paper>
                        </Box>
                    )}

                    {previousAnalyses.length > 0 && (
                        <Box>
                            <Divider sx={{ my: 2 }} />

                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 700, mb: 1 }}
                            >
                                Storico analisi ({previousAnalyses.length})
                            </Typography>

                            {previousAnalyses.map((analysis, index) => (
                                <Accordion
                                    key={analysis.id}
                                    disableGutters
                                    sx={{
                                        mb: 1,
                                        border: 1,
                                        borderColor: "divider",
                                        borderRadius: 1,
                                        "&:before": {
                                            display: "none",
                                        },
                                    }}
                                >
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                    >
                                        <Box>
                                            <Typography sx={{fontWeight : 600}}>
                                                Analisi precedente #{previousAnalyses.length - index}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {new Date(
                                                    analysis.created_at
                                                ).toLocaleString("it-IT")}
                                            </Typography>

                                            <Typography variant="body2">
                                                {analysis.category} ·{" "}
                                                {priorityLabels[analysis.priority] ??
                                                    analysis.priority}
                                            </Typography>
                                        </Box>
                                    </AccordionSummary>

                                    <AccordionDetails>
                                        <AnalysisContent analysis={analysis} />
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    )}
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose}>Chiudi</Button>
            </DialogActions>
        </Dialog>
    );
}
