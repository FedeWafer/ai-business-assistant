
import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Typography,
    Alert,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TablePagination,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import RequestTable from "../components/requests/RequestTable";
import RequestForm from "../components/requests/RequestForm";
import RequestDetails from "../components/requests/RequestDetails";
import RequestEditForm from "../components/requests/RequestEditForm";

import { requestsService } from "../services/requestsService";
import type { BusinessRequest } from "../types/request";
import { useLocation, useNavigate } from "react-router-dom";
import type { RequestAnalysis } from "../types/requestAnalysis";

export default function RequestsPage() {

    const location = useLocation();
    const navigate = useNavigate();

    const filterStatus = location.state?.status;
    const filterPriority = location.state?.priority;


    const [requests, setRequests] = useState<BusinessRequest[]>([]);
    const [analyses, setAnalyses] = useState<Record<string, RequestAnalysis>>({});
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("");
    const [sortOrder, setSortOrder] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("")
    const [aiAnalysisFilter, setAiAnalysisFilter] = useState("")
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [selectedRequest, setSelectedRequest] =
        useState<BusinessRequest | null>(null);

    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        async function loadRequests() {

            try {
                setLoading(true);
                setError("");

                const data = await requestsService.getAll();
                setRequests(data);

                const analysesData = await Promise.all(
                    data.map(async (request) => {
                        const analyses = await requestsService.getAnalyses(request.id);

                        return {
                            requestId: request.id,
                            analysis: analyses[0] ?? null
                        }
                    })
                );
                
                const analysesMap: Record<string, RequestAnalysis> = {};

                analysesData.forEach(({ requestId, analysis }) => {
                    if (analysis){
                        analysesMap[requestId] = analysis;
                    }
                });
               
                setAnalyses(analysesMap)



            } catch (err) {
                console.error("Errore nel caricamento delle richieste:", err);
                setError("Impossibile caricare le richieste.");
            } finally {
                setLoading(false);
            }
        }
        void loadRequests();
    }, [refreshKey]);

    useEffect(() => {
        const openRequestId = location.state?.openRequestId;

        if (!openRequestId || loading) {
            return;
        }

        const request = requests.find(
            (item) => item.id === openRequestId
        );

        if (request) {
            setSelectedRequest(request);
            setDetailsOpen(true);
        }

        navigate(location.pathname, {
            replace: true,
            state: null,
        });
    }, [location, loading, requests, navigate]);

    useEffect(() => {
        setPage(0);
    }, [searchTerm, statusFilter, priorityFilter,sortOrder, aiAnalysisFilter])

    const filteredRequests = requests.filter((request) => {
        if (filterStatus && request.status !== filterStatus) {
            return false;
        }

        if (statusFilter && request.status !== statusFilter){
            return false;
        }

        if (filterPriority ) {
            const  analysis = analyses[request.id];

            if(!analyses || analysis.priority !== filterPriority){
                return false;
            }
        }

        if (priorityFilter){
            const analysis = analyses[request.id];

            if (!analysis || analysis.priority !== priorityFilter){
                return false
            }
        }
        
        if (aiAnalysisFilter === "analyzed" && !analyses[request.id]) {
            return false;
        }

        if (aiAnalysisFilter === "not_analyzed" && analyses[request.id]) {
            return false;
        }

        const search = searchTerm.toLocaleLowerCase().trim();

        if (search) {
            const matchesSearch =
                request.contact_name.toLowerCase().includes(search) ||
                request.contact_email?.toLowerCase().includes(search) ||
                request.subject.toLowerCase().includes(search);

                if(!matchesSearch){
                    return false;
                }
        }


        return true;
    })

    const priorityRank: Record<string, number> = {
        low: 1,
        medium: 2,
        high: 3,
        urgent: 4,
    }


    const sortedRequests = [...filteredRequests].sort((a, b) => {
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();

        const priorityA = priorityRank[analyses[a.id]?.priority ?? ""] ?? 0;
        const priorityB = priorityRank[analyses[b.id]?.priority ?? ""] ?? 0;


        switch (sortOrder) {
            case "oldest":
                return dateA - dateB;

            case "priority_high":
                return priorityB - priorityA;

            case "priority_low":
                return priorityA - priorityB;

            case "newest":
            default:
                return dateB - dateA;
        }
    })

    const paginatedRequests = sortedRequests.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );


    function handleCreated() {
        setRefreshKey((previous) => previous + 1);
    }

    function handleUpdated() {
        setRefreshKey((previous) => previous + 1);
        setSelectedRequest(null);
        setEditOpen(false);
    }

    function handleDetails(request: BusinessRequest) {
        setSelectedRequest(request);
        setDetailsOpen(true);
    }

    function handleEdit(request: BusinessRequest) {
        setSelectedRequest(request);
        setEditOpen(true);
    }

    function handleDeleteClick(request: BusinessRequest) {
        setSelectedRequest(request);
        setDeleteOpen(true);
    }

    async function handleDeleteConfirm() {
        if (!selectedRequest) return;

        try {
            setDeleting(true);
            setError("");

            await requestsService.delete(selectedRequest.id);

            setDeleteOpen(false);
            setSelectedRequest(null);
            setRefreshKey((previous) => previous + 1);
        } catch (err) {
            console.error("Errore nell'eliminazione della richiesta:", err);
            setError("Impossibile eliminare la richiesta.");
        } finally {
            setDeleting(false);
        }
    }

    function handleCloseDetails() {
        setDetailsOpen(false);
        setSelectedRequest(null);
        setRefreshKey((prev) => prev + 1 )
    }

    function handleCloseEdit() {
        setEditOpen(false);
        setSelectedRequest(null);
    }

    function handleCloseDelete() {
        if (deleting) return;
        setDeleteOpen(false);
        setSelectedRequest(null);
    }

    const resetFilter = () => {
        setSearchTerm("");
        setStatusFilter("");
        setPriorityFilter("");
        setAiAnalysisFilter("");
        setSortOrder("newest");

        navigate(location.pathname, {
            replace: true,
            state: null,
        });;

        setPage(0)
    };


    const exportRequestCSV = () => {
        const headers = [
            "Nome contatto",
            "Email",
            "Oggetto",
            "Messaggio",
            "Fonte",
            "Stato",
            "Data creazione",
            "Categoria AI",
            "Priorità AI",
            "Intento cliente",
            "Riassunto AI",
            "Informazioni mancanti",
            "Risposta suggerita AI",
        ];

        const escapeCSV = (value : string) => {
            return `"${value.replace(/"/g, '""')}"`;
        }

        const priorityLabels: Record<string, string> = {
            low: "Bassa",
            medium: "Media",
            high: "Alta",
            urgent: "Urgente",
        };

        const requestStatusLabels: Record<string, string> = {
            new: "Nuova",
            in_progress: "In lavorazione",
            waiting: "In attesa",
            converted: "Convertita",
            rejected: "Rifiutata",
        };

        const rows = sortedRequests.map((request) => {
            const analysis = analyses[request.id];

            return [
                request.contact_name,
                request.contact_email ?? "",
                request.subject,
                request.message,
                request.source,
                requestStatusLabels[request.status] ?? request.status,
                new Date(request.created_at).toLocaleString("it-IT"),

                analysis?.category ?? "",
                analysis ? priorityLabels[analysis.priority] ?? analysis.priority : "",
                analysis?.intent ?? "",
                analysis?.summary ?? "",
                analysis?.missing_information?.join(", ") ?? "",
                analysis?.suggested_reply ?? "",
            ];
        });

        const csvContent = [
            headers,
            ...rows,
        ].
        map((row) => row.map(escapeCSV).join(";"))
        .join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            {type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")

        link.href = url
        link.download = "richeste-commerciali.csv"

        document.body.appendChild(link)
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url)
    };

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                    gap: 2,
                    flexWrap: "wrap",
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{fontWeight:700}}>
                        Richieste
                    </Typography>

                    <Typography color="text.secondary">
                        Gestisci le richieste commerciali ricevute.
                    </Typography>
                    {(filterStatus || filterPriority) && (
                        <Alert
                            severity="info"
                            sx={{ mt: 2 }}
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={() =>
                                        navigate(location.pathname, {
                                            replace: true,
                                            state: null,
                                        })
                                    }
                                >
                                    Rimuovi filtro
                                </Button>
                            }
                        >
                            Filtro attivo:{" "}
                            {filterStatus === "new" && "Nuove richieste"}
                            {filterStatus === "waiting" && "Richieste in attesa"}
                            {filterPriority === "urgent" && "Priorità AI urgente"}
                        </Alert>
                    )}
                    
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setFormOpen(true)}
                >
                    Nuova richiesta
                </Button>

                <Button
                    variant="outlined"
                    color="secondary"
                    onClick={resetFilter}>
                        Azzera Filtri
                </Button>
                <Button
                    variant="outlined"
                    color="success"
                    onClick={exportRequestCSV}>
                        Esporta CSV
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <TextField
                fullWidth
                size="small"
                label="Cerca richiesta"
                placeholder="Nome referente, email o oggetto..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                sx={{ mb: 2 }}
            />

            <FormControl fullWidth size="small" sx={{ mb:2}}>
                <InputLabel id = "status-filter-label">
                    Filtra per stato
                </InputLabel>
                <Select
                    labelId="status-filter-label"
                    value={statusFilter}
                    label="Filtra per stato"
                    onChange={(event) => setStatusFilter(event.target.value)}
                    >
                    <MenuItem value="">Tutti gli stati</MenuItem>
                    <MenuItem value="new">Nuova</MenuItem>
                    <MenuItem value="in_progress">In lavorazione</MenuItem>
                    <MenuItem value="waiting">In attesa</MenuItem>
                    <MenuItem value="converted">Convertita</MenuItem>
                    <MenuItem value="rejected">Rifiutata</MenuItem>

                </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel id="priority-filter-label">
                    Filtra per priorità AI
                </InputLabel>

                <Select
                    labelId="priority-filter-label"
                    value={priorityFilter}
                    label="Filtra per priorità AI"
                    onChange={(event) => setPriorityFilter(event.target.value)}
                >
                    <MenuItem value="">Tutte le priorità</MenuItem>
                    <MenuItem value="urgent">Urgente</MenuItem>
                    <MenuItem value="high">Alta</MenuItem>
                    <MenuItem value="medium">Media</MenuItem>
                    <MenuItem value="low">Bassa</MenuItem>
                </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Analisi AI</InputLabel>
                <Select
                    value={aiAnalysisFilter}
                    label="Analisi AI"
                    onChange={(event) => {
                        setAiAnalysisFilter(event.target.value);
                    }}
                >
                    <MenuItem value="">Tutte</MenuItem>
                    <MenuItem value="analyzed">Analizzate dall'AI</MenuItem>
                    <MenuItem value="not_analyzed">Non analizzate</MenuItem>
                </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel id="sort-order-label">
                    Ordina per data
                </InputLabel>

                <Select
                    labelId="sort-order-label"
                    value={sortOrder}
                    label="Ordina per data"
                    onChange={(event) => setSortOrder(event.target.value)}
                >
                    <MenuItem value="newest">Più recenti</MenuItem>
                    <MenuItem value="oldest">Più vecchie</MenuItem>

                    <MenuItem value="priority_high">Priorità più alta</MenuItem>
                    <MenuItem value="priority_low">Priorità più bassa</MenuItem>

                </Select>
            </FormControl>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <RequestTable
                    requests={paginatedRequests}
                    analyses={analyses}
                    onDetails={handleDetails}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            )}
            <TablePagination
                component="div"
                count={sortedRequests.length}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                    setRowsPerPage(parseInt(event.target.value, 10));
                    setPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage="Richeste per pagina: "
                labelDisplayedRows={({from, to, count}) =>
                    `${from}-${to} di ${count}`
                    }
                />
                
            <RequestForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onCreated={handleCreated}
            />

            <RequestDetails
                open={detailsOpen}
                request={selectedRequest}
                onClose={handleCloseDetails}
            />

            <RequestEditForm
                open={editOpen}
                request={selectedRequest}
                onClose={handleCloseEdit}
                onUpdated={handleUpdated}
            />

            <Dialog
                open={deleteOpen}
                onClose={handleCloseDelete}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>Elimina richiesta</DialogTitle>

                <DialogContent>
                    Sei sicuro di voler eliminare la richiesta
                    {" "}
                    <strong>{selectedRequest?.subject}</strong>?
                    Questa operazione non può essere annullata.
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCloseDelete} disabled={deleting}>
                        Annulla
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={handleDeleteConfirm}
                        disabled={deleting}
                    >
                        {deleting ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            "Elimina"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
