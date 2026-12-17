
import { Typography, Box, CircularProgress, Alert, Card, CardContent, TableContainer, Table, TableHead, TableCell, TableRow, TableBody, Chip, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import type { Customer } from "../types/customer";
import { useEffect, useState } from "react";
import { customerService } from "../services/customerService";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import type { BusinessRequest } from "../types/request";
import type { FollowUp } from "../types/followUp";
import { requestsService } from "../services/requestsService";
import followUpService from "../services/followUpService";
import { EventAvailable, HourglassEmpty, Inbox, Psychology, WarningAmber } from "@mui/icons-material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import type { RequestAnalysis } from "../types/requestAnalysis";
import { useNavigate } from "react-router-dom";



const requestStatusLabels: Record<string, string> = {
    new: "Nuova",
    in_progress: "In lavorazione",
    waiting: "In attesa",
    converted: "Convertita",
    rejected: "Rifiutata",
};

const priorityLabels: Record<string, string> = {
    low: "Bassa",
    medium: "Media",
    high: "Alta",
    urgent: "Urgente",
};






export default function DashboardPage() {

    const navigate = useNavigate()

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [requests, setRequests] = useState<BusinessRequest[]>([]);
    const [followUps, setFollowUps] = useState<FollowUp[]>([])
    const [latestAnalyses, setLatestAnalyses] = useState<Record<string, RequestAnalysis>>({})
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<7 | 30 | 90>(30)
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboar = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    customersData,
                    requestsData,
                    followUpsData,
                ] = await Promise.all([
                    customerService.getAll(),
                    requestsService.getAll(),
                    followUpService.getAll(),
                ]);
                setCustomers(customersData);
                setRequests(requestsData);
                setFollowUps(followUpsData);

                const analysesEntries = await Promise.all(
                    requestsData.map(async (request) => {
                        try {
                            const analyses = await requestsService.getAnalyses(request.id);

                            return [
                                request.id,
                                analyses[0] ?? null,
                            ] as const;
                        } catch {
                            return [request.id, null] as const;
                        }
                    })
                );

                const analysesMap: Record<string, RequestAnalysis> = {};

                analysesEntries.forEach(([requestId, analysis]) => {
                    if (analysis) {
                        analysesMap[requestId] = analysis;
                    }
                })

                setLatestAnalyses(analysesMap);

            } catch (err) {
                console.log(err);
                setError("impossibile caricare i dati della dashboard");
            } finally {
                setLoading(false)
            }
        };
        loadDashboar();
    }, []);

    const periodStartDate = new Date();
    periodStartDate.setDate(periodStartDate.getDate() - period);

    const now = new Date();

    const filteredRequests = requests.filter((request) => {
        const requestDate = new Date(request.created_at);

        return requestDate >= periodStartDate && requestDate <= now;
    })

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const newCustomers = customers.filter((customer) => {
        const date = new Date(customer.created_at);

        return (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        );
    });

    const newRequests = filteredRequests.filter(
        (request) => request.status === "new"
    );

    const waitingRequests = filteredRequests.filter(
        (request) => request.status === "waiting"
    );

    const nextSevenDays = new Date();
    nextSevenDays.setDate(now.getDate() + 7);


    const upcomingFollowUps = followUps.filter((followUp) => {
        const dueDate = new Date(followUp.due_at);

        return (
            followUp.status === "pending" &&
            dueDate >= now &&
            dueDate <= nextSevenDays
        )
    })



    const chartData = Array.from(
        { length: period === 7 ? 7 : period === 30 ? 30 : 13 },
        (_, index) => {
            const date = new Date(periodStartDate);

            if (period === 90) {
                date.setDate(date.getDate() + index * 7);
            } else {
                date.setDate(date.getDate() + index);
            }

            const nextDate = new Date(date);

            if (period === 90) {
                nextDate.setDate(nextDate.getDate() + 7);
            } else {
                nextDate.setDate(nextDate.getDate() + 1);
            }

            const total = filteredRequests.filter((request) => {
                const requestDate = new Date(request.created_at);

                return requestDate >= date && requestDate < nextDate;
            }).length;

            const analyzed = filteredRequests.filter((request) => {
                const requestDate = new Date(request.created_at);

                return (
                    requestDate >= date &&
                    requestDate < nextDate &&
                    Boolean(latestAnalyses[request.id])
                );
            }).length;

            return {
                periodo: period === 90
                    ? `Sett. ${index + 1}`
                    : date.toLocaleDateString("it-IT", {
                        day: "2-digit",
                        month: "short",
                    }),
                richieste: total,
                analizzateAI: analyzed,
            };
        }
    );

    const recentCustomers = [...customers].sort(
        (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
    ).slice(0, 5);

    const recentRequests = [...filteredRequests].sort(
        (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
    ).slice(0, 5);

    const filteredPriorityAnalyses = filteredRequests.map(
        (request) => latestAnalyses[request.id]).filter(
            (analysis): analysis is RequestAnalysis => Boolean(analysis));


    const analyzedRequests = filteredRequests.filter(
        (request) => Boolean(latestAnalyses[request.id])
    );

    const analyzedPercentage = filteredRequests.length > 0
        ? Math.round((analyzedRequests.length / filteredRequests.length) * 100)
        :0

    const priorityDistribution = [
        {
            name: "Bassa",
            value: filteredPriorityAnalyses.filter((a) => a.priority === "low").length,
            color: "#22C55E",
        },
        {
            name: "Media",
            value: filteredPriorityAnalyses.filter((a) => a.priority === "medium").length,
            color: "#3B82F6",
        },
        {
            name: "Alta",
            value: filteredPriorityAnalyses.filter((a) => a.priority === "high").length,
            color: "#F59E0B",
        },
        {
            name: "Urgente",
            value: filteredPriorityAnalyses.filter((a) => a.priority === "urgent").length,
            color: "#EF4444",
        },
    ];

    const stats = [{
        label: "Clienti Totali",
        value: customers.length,
        icon: <PeopleIcon fontSize="large" />,
        path: "/customers"
    },
    {
        label: "Richieste analizzate AI",
        value: `${analyzedRequests.length} (${analyzedPercentage}%)`,
        icon: <Psychology fontSize="large" />,
        path: "/requests",
    },
    {
        label: "Nuovi Clienti questo mese",
        value: newCustomers.length,
        icon: <PersonAddIcon fontSize="large" />,
        path: "/customers"
    },
    {
        label: "Follow-up in scadenza",
        value: upcomingFollowUps.length,
        icon: <EventAvailable fontSize="large" />,
        path: "/follow-ups",
    },
    {
        label: "Nuove richieste",
        value: newRequests.length,
        icon: <Inbox fontSize="large" />,
        path: "/requests",
        status: "new",
    },
    {
        label: "Richieste in attesa",
        value: waitingRequests.length,
        icon: <HourglassEmpty fontSize="large" />,
        path: "/requests",
        status: "waiting",
    },
    {
        label: "Richeste urgenti AI",
        value: filteredPriorityAnalyses.filter(
            (analysis) => analysis.priority === "urgent"
        ).length,
        icon: <WarningAmber fontSize="large" />,
        path: "/requests",
        priority: "urgent",
    },
    ];

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>
    }

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Dashboard
            </Typography>

            <FormControl size="small" sx={{ minWidth: 100, mt: 2 }}>
                <InputLabel id="period-filter-label">
                    Periodo
                </InputLabel>

                <Select
                    labelId="period-filter-label"
                    value={period}
                    label="Periodo"
                    onChange={(event) =>
                        setPeriod(Number(event.target.value) as 7 | 30 | 90)
                    }>
                    <MenuItem value={7}>Ultimi 7 giorni</MenuItem>
                    <MenuItem value={30}>Ultimi 30 giorni</MenuItem>
                    <MenuItem value={90}>Ultimi 90 giorni</MenuItem>
                </Select>
            </FormControl>

            <Typography sx={{ color: "text.secondary", mb: 4 }}>
                Panoramica della tua attività aziendale.
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        lg: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 3,
                    mb: 4,
                }}>
                {stats.map((stat) => (
                    <Card
                        key={stat.label}
                        onClick={() => navigate(stat.path, {
                            state: {
                                status: "status" in stat ? stat.status : undefined,
                                priority: "priority" in stat ? stat.priority : undefined,
                            },
                        })}
                        sx={{
                            borderRadius: 3,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow: 4,
                            },
                        }}
                    >
                        <CardContent>
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <Box>
                                    <Typography sx={{ color: "text.secondary", mb: 1 }}>
                                        {stat.label}
                                    </Typography>

                                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                        {stat.value}
                                    </Typography>
                                </Box>

                                <Box color="primary.main">
                                    {stat.icon}
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            <Card sx={{ borderRadius: 3, mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                        Andamento richieste commerciali
                    </Typography>

                    <Box sx={{ width: "100%", height: 320 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="periodo" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="richieste"
                                    fill="#7C3AED"
                                    radius={[6, 6, 0, 0]}
                                />
                                <Bar
                                    dataKey="analizzateAI"
                                    name="Analizzate dall'AI"
                                    fill="#10B981"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </Box>
                </CardContent>
            </Card>
            <Card sx={{ borderRadius: 3, mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                        Distribuzione richieste per priorità AI
                    </Typography>

                    {priorityDistribution.every((item) => item.value === 0) ? (
                        <Typography color="text.secondary" sx={{ py: 5, textAlign: "center" }}>
                            Nessuna richiesta è stata ancora analizzata dall'AI.
                        </Typography>
                    ) : (
                        <Box sx={{ width: "100%", height: 320 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={priorityDistribution}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={110}
                                        label>
                                        {priorityDistribution.map((item) => (
                                            <Cell
                                                key={item.name}
                                                fill={item.color}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </Box>
                    )

                    }
                </CardContent>

            </Card>

            <Card sx={{ borderRadius: 3, mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Ultime richieste commerciali
                    </Typography>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Referente</TableCell>
                                    <TableCell>Oggetto</TableCell>
                                    <TableCell>Data</TableCell>
                                    <TableCell>Stato</TableCell>
                                    <TableCell>Priorità AI</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {recentRequests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            Nessuna richiesta disponibile.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recentRequests.map((request) => (
                                        <TableRow
                                            key={request.id}
                                            hover
                                            onClick={() =>
                                                navigate("/requests", {
                                                    state: { openRequestId: request.id },
                                                })
                                            }
                                            sx={{ cursor: "pointer" }}>
                                            <TableCell>
                                                {request.contact_name}
                                            </TableCell>

                                            <TableCell>
                                                {request.subject}
                                            </TableCell>

                                            <TableCell>
                                                {new Date(
                                                    request.created_at
                                                ).toLocaleDateString("it-IT")}
                                            </TableCell>

                                            <TableCell>
                                                {requestStatusLabels[request.status] ?? request.status}
                                            </TableCell>

                                            <TableCell>
                                                {latestAnalyses[request.id] ? (
                                                    <Chip
                                                        label={
                                                            priorityLabels[latestAnalyses[request.id].priority] ??
                                                            latestAnalyses[request.id].priority
                                                        }
                                                        size="small"
                                                        color={
                                                            latestAnalyses[request.id].priority === "urgent"
                                                                ? "error"
                                                                : latestAnalyses[request.id].priority === "high"
                                                                    ? "warning"
                                                                    : latestAnalyses[request.id].priority === "medium"
                                                                        ? "info"
                                                                        : "success"
                                                        }
                                                    />
                                                ) : (
                                                    <Chip
                                                        label="Non analizzata"
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Ultimi clienti inseriti
                    </Typography>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Nome</TableCell>
                                    <TableCell>Azienda</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Data inserimento</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {recentCustomers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center">
                                            Nessun cliente disponibile.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recentCustomers.map((customer) => (
                                        <TableRow key={customer.id} hover>
                                            <TableCell>{customer.name}</TableCell>

                                            <TableCell>
                                                {customer.company_name || "-"}
                                            </TableCell>

                                            <TableCell>
                                                {customer.email || "-"}
                                            </TableCell>

                                            <TableCell>
                                                {new Date(customer.created_at).toLocaleDateString(
                                                    "it-IT"
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
}

