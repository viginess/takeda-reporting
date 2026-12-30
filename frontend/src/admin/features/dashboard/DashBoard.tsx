import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell, FileText, CheckCircle, Clock, AlertTriangle, TrendingUp,
} from "lucide-react";
import { trpc } from "../../../utils/config/trpc";
import { useNavigate } from "react-router-dom";
import {
  Box, Flex, Text, Heading, Button, SimpleGrid,
  Card, CardBody, HStack, Skeleton
} from "@chakra-ui/react";
import { NotificationLogTable } from "../company/components/NotificationLogTable";
import { DashboardCharts } from "./DashboardCharts";
import { DashboardUrgentCases } from "./DashboardUrgentCases";
import { DashboardNotificationBell } from "./DashboardNotificationBell";

const STATS_CONFIG   = {
  total:   { title: "Total Reports",   icon: FileText,      color: "#CE0037" },
  pending: { title: "Pending Review", icon: Clock,         color: "#f59e0b" },
  approved: { title: "Approved",       icon: CheckCircle,   color: "#10b981" },
  urgent:  { title: "Urgent Cases",   icon: AlertTriangle, color: "#ef4444" },
};

// ── Main Component ─────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMounting, setIsMounting] = useState(true);
  const utils = trpc.useContext();

  useEffect(() => {
    const timer = setTimeout(() => setIsMounting(false), 500);
    return () => clearTimeout(timer);
  }, []);
  
  // Real Data Queries
  const { data: notifications = [] } = trpc.notifications.getAll.useQuery(undefined, { refetchInterval: 5000 });
  const { data: dashboardStats, isLoading: statsLoading } = trpc.admin.getDashboardStats.useQuery();
  const { data: urgentReports = [], isLoading: urgentLoading } = trpc.admin.getUrgentReports.useQuery();
  const { data: statusDistribution = [], isLoading: pieLoading } = trpc.admin.getStatusDistribution.useQuery();
  const { data: monthlyVolume = [], isLoading: areaLoading } = trpc.admin.getMonthlyVolume.useQuery();

  const markReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });
  const markAllReadMutation = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });

  const markRead = (id: number) => markReadMutation.mutate({ id });
  const markAllRead = () => markAllReadMutation.mutate();

  // Only show unread notifications in the dashboard bell dropdown
  const visibleNotifs = notifications.filter((n) => !n.read);

  return (
    <Box minH="100%" bg="#f8fafc" fontFamily="'DM Sans', system-ui, sans-serif" p={{ base: 4, md: 6, lg: 8 }}>

      {/* ── Header ── */}
      <Flex direction={{ base: 'column', sm: 'row' }} align={{ base: 'flex-start', sm: 'center' }} justify="space-between" mb={7} gap={4}>
        <Box as={motion.div} {...({} as any)} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <Heading as="h1" size="lg" color="#0f172a" letterSpacing="-0.5px">Admin Dashboard</Heading>
          <Text color="#64748b" mt={1} fontSize="sm">Overview of reports and system activity</Text>
        </Box>

        <DashboardNotificationBell
          notifOpen={notifOpen}
          onToggle={() => setNotifOpen((o) => !o)}
          visibleNotifs={visibleNotifs}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
        />
      </Flex>

      {/* ── Stat Cards ── */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={4} mb={6}>
        {Object.entries(STATS_CONFIG).map(([key, cfg], i) => (
          <Card
            as={motion.div}
            key={key}
            {...({} as any)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }}
            borderRadius="2xl"
            variant="outline"
            boxShadow="sm"
          >
            <CardBody p={5}>
              <Flex justify="space-between" align="flex-start" mb={3}>
                <Text fontSize="sm" color="#64748b" fontWeight="medium">{cfg.title}</Text>
                <Flex bg={`${cfg.color}18`} borderRadius="lg" p={2}>
                  <cfg.icon size={16} color={cfg.color} />
                </Flex>
              </Flex>
              {statsLoading || isMounting ? (
                <Skeleton h="40px" w="60px" borderRadius="md" mt={1} />
              ) : (
                <Text fontSize="3xl" fontWeight="extrabold" color="#0f172a" letterSpacing="-1px">
                  {dashboardStats ? (dashboardStats as any)[key] : 0}
                </Text>
              )}
              <Flex mt={2} align="center" gap={1}>
                {/* Visual Placeholder for trend */}
                <TrendingUp size={12} color="#10b981" />
                <Text fontSize="xs" color="#10b981" fontWeight="semibold">
                  Live
                </Text>
                <Text fontSize="xs" color="#94a3b8" ml={1}>Synced</Text>
              </Flex>
            </CardBody>
          </Card>
        ))}
      </SimpleGrid>

      <DashboardUrgentCases
        urgentReports={urgentReports}
        urgentLoading={urgentLoading}
        isMounting={isMounting}
        onViewAll={() => navigate('/admin/reports')}
      />

      <DashboardCharts
        monthlyVolume={monthlyVolume}
        statusDistribution={statusDistribution}
        areaLoading={areaLoading}
        pieLoading={pieLoading}
        isMounting={isMounting}
      />

      {/* ── Global Transmission Log ── */}
      <Card
        as={motion.div}
        {...({} as any)}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        borderRadius="2xl"
        variant="outline"
        boxShadow="sm"
        overflow="hidden"
        mb={6}
      >
        <Flex p={4} px={5} borderBottom="1px solid" borderColor="#f1f5f9" justify="space-between" align="center">
          <HStack spacing={2}>
            <Bell size={18} color="#CE0037" />
            <Text fontWeight="bold" fontSize="sm" color="#0f172a">Global Transmission Log</Text>
          </HStack>
          <Button variant="link" color="#CE0037" size="xs" onClick={() => navigate('/admin/manufacturers')}>
            Manage Manufacturers
          </Button>
        </Flex>
        <Box p={4} overflowX="auto">
          <NotificationLogTable />
        </Box>
      </Card>
    </Box>
  );
}

