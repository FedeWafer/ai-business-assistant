import { Box, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import type { BusinessRequest } from "../../types/request";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import type { RequestAnalysis } from "../../types/requestAnalysis";


interface RequestTableProps {
    requests: BusinessRequest[];
    analyses: Record<string, RequestAnalysis>;
    onDetails: (request: BusinessRequest) => void
    onEdit: ( request: BusinessRequest) => void
    onDelete: (request: BusinessRequest) => void
}



const statusLabels: Record<string, string> = {
    new: "Nuova",
    in_progress: "In lavorazione",
    waiting: "In attesa",
    converted: "Convertita",
    rejected: "Rifiutata",
}

const statusColors: Record<
    string,
    "default" | "primary" | "warning" | "success" | "error"
> = {
    new: "primary",
    in_progress: "warning",
    waiting: "default",
    converted: "success",
    rejected: "error",
};

const priorityLabels: Record<string, string> = {
    low: "Bassa",
    medium: "Media",
    high: "Alta",
    urgent: "Urgente",
};

const priorityColors: Record<
    string,
    "success" | "info" | "warning" | "error"
> = {
    low: "success",
    medium: "info",
    high: "warning",
    urgent: "error",
};

export default function RequestTable({
    requests,
    onDetails,
    onEdit,
    onDelete,
    analyses,
}: RequestTableProps){
    return(
        <TableContainer component={Paper} sx ={{ borderRadius: 2}}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Contatto</TableCell>
                        <TableCell>Oggetto</TableCell>
                        <TableCell>Provenienza</TableCell>
                        <TableCell>Stato</TableCell>
                        <TableCell>Categoria AI</TableCell>
                        <TableCell>Priorità AI</TableCell>
                        <TableCell>Riepilogo AI</TableCell>
                        <TableCell>Data</TableCell>
                        <TableCell align="right">Azioni</TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {requests.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={9}>
                                <Box sx={{ py : 4, textAlign: "center"}}>
                                    <Typography color="text.secondary">
                                        Nessuna richiesta presente
                                    </Typography>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ) : (
                        requests.map((request) => (
                            <TableRow key={request.id} hover>
                                <TableCell>
                                    <Typography sx={{fontWeight: 600}}>
                                        {request.contact_name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {request.contact_email || "Nessuna E-mail"}
                                    </Typography>
                                </TableCell>

                                <TableCell>{request.subject}</TableCell>
                                <TableCell>{request.source}</TableCell>

                                <TableCell>
                                    {analyses[request.id]?.category ?? "Non analizzata"}
                                </TableCell>

                                <TableCell>
                                    {analyses[request.id] ? (
                                        <Chip
                                            size="small"
                                            label={priorityLabels[analyses[request.id].priority]}
                                            color={priorityColors[analyses[request.id].priority]}
                                        />
                                    ) : (
                                        "Non analizzata"
                                    )}
                                </TableCell>

                                <TableCell>
                                    <Typography
                                        variant="body2"
                                        sx={{ maxWidth: 250 }}
                                    >
                                        {analyses[request.id]?.summary ?? "Nessun riepilogo"}
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    <Chip 
                                        size="small"
                                        label={statusLabels[request.status] ?? request.status }
                                        color={statusColors[request.status] ?? "default"} >
                                    </Chip>
                                </TableCell>

                                <TableCell>
                                    {new Date(request.created_at).toLocaleString("it-IT")}
                                </TableCell>

                                <TableCell align="right">
                                    <IconButton
                                    color="primary"
                                    onClick={() => onDetails(request)}
                                    aria-label="Dettaglia" >
                                        <VisibilityIcon/>
                                    </IconButton>
                                    <IconButton
                                    color="primary"
                                    aria-label="Modifica"
                                    onClick={() => onEdit(request)} >
                                        <EditIcon/>       
                                    </IconButton>
                                    <IconButton
                                    color="error"
                                    aria-label="Elimina"
                                    onClick={() => onDelete(request)} >
                                        <DeleteIcon/>
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
