import { useEffect, useState } from "react";
import type { Customer } from "../../types/customer";
import { customerService } from "../../services/customerService";
import { Alert, CircularProgress, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";


interface CustomerTableProps {
    refreshKey: number;
    onEdit: (customer : Customer) => void;
    onDelete: ( customer: Customer) => void;
}

export default function CustomerTable(
    {
        refreshKey,
        onEdit,
        onDelete,
     }: CustomerTableProps
) {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    useEffect(() => {
        const loadCustomers = async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await customerService.getAll();
                setCustomers(data);
            } catch (err) {
                console.error(err);
                setError("impossibile caricare i clienti");
            } finally {
                setLoading(false);
            }
        };

        loadCustomers();
    }, [refreshKey]);

    if(loading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <TableContainer component={Paper} sx={{ borderRadius : 3 }}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell><strong>Nome</strong></TableCell>
                        <TableCell><strong>Email</strong></TableCell>
                        <TableCell><strong>Telefono</strong></TableCell>
                        <TableCell><strong>Azienda</strong></TableCell>
                        <TableCell align="right">Azioni</TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {customers.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={4} align="center">
                                Nussun cliente presente.
                            </TableCell>
                        </TableRow>
                    ) :(
                        customers.map((customer) => (
                            <TableRow key={customer.id} hover>
                                <TableCell>{customer.name}</TableCell>
                                <TableCell>{customer.email || "-"}</TableCell>
                                <TableCell>{customer.phone || "-"}</TableCell>
                                <TableCell>{customer.company_name || "-"}</TableCell>

                                <TableCell align="left">
                                    <Tooltip title="Modifica cliente">
                                        <IconButton
                                        color="primary"
                                        onClick={() => onEdit(customer)}>
                                            <EditIcon/>
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Elimina cliente">
                                        <IconButton
                                        color="error"
                                        onClick={() => onDelete(customer)}>
                                            <DeleteIcon />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}