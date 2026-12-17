import { Alert, Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CustomerTable from "../components/customers/CustomerTable";
import { useState } from "react";
import CustumerForm from "../components/customers/CustomerForm";
import type { Customer } from "../types/customer";
import { customerService } from "../services/customerService";
import CustomerEditForm from "../components/customers/CustomerEditForm";


export default function CustomersPage() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [openForm, setOpenForm] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer |null>(null);
    const [error, setError] = useState("");
    const refreshCustomers = () => {
        setRefreshKey((prev) => prev + 1);
    };

    const handleDelete = async (customer: Customer) => {
        const confirmed  = window.confirm(
            `Vuoi eliminare il cliente ${customer.name}?`
        );

        if (!confirmed) return;

        try{
            setError("")
            await customerService.delete(customer.id);
            refreshCustomers();
        } catch (err){
            console.error(err);
            setError("Errore durante l'eliminazione del cliente")
        }
    };

    const handleCreated = () => {
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
            }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                        Clienti
                    </Typography>

                    <Typography color="text.secondary" sx={{ mb: 3 }}>
                        Gestisci e monitora i clienti della tua azienda.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenForm(true)}
                    >
                        Nuovo Cliente
                    </Button>
                </Box>
                {error && (
                    <Alert
                    severity="error"
                    sx={{mb : 2}}
                    onClose={() => setError("")}>
                        {error}
                    </Alert>
                )}
            <CustomerTable 
                refreshKey={refreshKey}
                onEdit={setSelectedCustomer}
                onDelete={handleDelete}
                />

            <CustumerForm
            open={openForm}
            onClose={() => setOpenForm(false)}
            onCreated={handleCreated}
            />

            <CustomerEditForm
                open={selectedCustomer !== null}
                customer={selectedCustomer}
                onClose={() => setSelectedCustomer(null)}
                onUpdated={refreshCustomers}
            />
        </Box>
    );
}