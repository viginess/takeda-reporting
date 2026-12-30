import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, AlertTriangle, CheckCircle, Info, Settings,
  Trash2, Check, Clock,
} from "lucide-react";

import { trpc } from "../../../utils/config/trpc";
import {
  Box, Flex, Text, Heading, Button, Badge, SimpleGrid,
  Skeleton, VStack
} from "@chakra-ui/react";
import { getGroupDate } from "../../../utils/common/date-utils";
import { NotificationItemCard } from "./NotificationItemCard";
import { NotificationFiltersBar } from "./NotificationFiltersBar";



// ── Config ────────────────────────────────────────────────────────────────────
const typeConfig: Record<string, { icon: any; color: string; bg: string; border: string; label: string }> = {
  urgent:   { icon: AlertTriangle, color: "#CE0037", bg: "red.50", border: "red.200", label: "Urgent"   },
  warning:  { icon: AlertTriangle, color: "#d97706", bg: "yellow.50", border: "yellow.200", label: "Warning"  },
  approved: { icon: CheckCircle,   color: "#059669", bg: "green.50", border: "green.200", label: "Approved" },
  info:     { icon: Info,          color: "#2563eb", bg: "blue.50", border: "blue.200", label: "Info"     },
  system:   { icon: Settings,      color: "#64748b", bg: "#f8fafc", border: "#e2e8f0", label: "System"   },
};

const filterOptions: { label: string; value: string }[] = [
  { label: "All",      value: "all"      },
  { label: "Urgent",   value: "urgent"   },
  { label: "Warning",  value: "warning"  },
  { label: "Approved", value: "approved" },
  { label: "Info",     value: "info"     },
  { label: "System",   value: "system"   },
];

// ── Helpers removed, now imported ──

// ── Component ─────────────────────────────────────────────────────────────────
export default function NotificationsPage() {
  const utils = trpc.useContext();
  const { data: notifications = [], isLoading } = trpc.notifications.getAll.useQuery(undefined, { refetchInterval: 5000 });

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [isMounting, setIsMounting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounting(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // ... (mutations same)
  const markAllReadMutation = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });
  const markReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });
  const deleteNotifMutation = trpc.notifications.delete.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });
  const clearAllMutation = trpc.notifications.clearAll.useMutation({
    onSuccess: () => utils.notifications.getAll.invalidate(),
  });

  const markAllRead = () => markAllReadMutation.mutate();
  const markRead = (id: number) => markReadMutation.mutate({ id });
  const deleteNotif = (id: number) => deleteNotifMutation.mutate({ id });
  const clearAll = () => clearAllMutation.mutate();

  const filtered = (notifications as any[]).filter((n: any) => {
    const matchType   = filter === "all" || n.type === filter;
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
                        n.desc.toLowerCase().includes(search.toLowerCase());
    const matchUnread = !showUnreadOnly || !n.read;
    return matchType && matchSearch && matchUnread;
  });

  const grouped = (filtered as any[]).reduce<Record<string, any[]>>((acc, n: any) => {
    const dateLabel = getGroupDate(n.createdAt);
    if (!acc[dateLabel]) acc[dateLabel] = [];
    acc[dateLabel].push(n);
    return acc;
  }, {});

  const unreadCount = (notifications as any[]).filter((n: any) => !n.read).length;

  return (
    <Box minH="100%" bg="#f8fafc" fontFamily="'DM Sans', system-ui, sans-serif" p={{ base: 4, md: 8 }}>

      {/* ── Header ── */}
      <Flex as={motion.div} {...({} as any)} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} direction={{ base: 'column', sm: 'row' }} align={{ base: 'flex-start', sm: 'center' }} justify="space-between" mb={{ base: 6, md: 8 }} gap={4}>
        <Box>
          <Flex align="center" gap={3} mb={1}>
            <Bell size={22} color="#CE0037" />
            <Heading as="h1" size={{ base: "md", md: "lg" }} color="#0f172a" letterSpacing="-0.5px">
              Notifications
            </Heading>
            {unreadCount > 0 && (
              <Badge bg="#CE0037" color="white" borderRadius="full" px={3} py={0.5} fontSize="xs" fontWeight="bold">
                {unreadCount}
              </Badge>
            )}
          </Flex>
          <Text color="#64748b" fontSize={{ base: "xs", md: "sm" }}>
            Stay updated on reports and system activity
          </Text>
        </Box>

        <Flex gap={2}>
          <Button
            as={motion.button}
            {...({} as any)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={markAllRead}
            variant="outline"
            bg="white"
            borderColor="#e2e8f0"
            borderRadius="lg"
            leftIcon={<Check size={14} />}
            fontSize="xs"
            color="#334155"
            boxShadow="sm"
            px={3}
          >
            Mark all read
          </Button>
          <Button
            as={motion.button}
            {...({} as any)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={clearAll}
            variant="outline"
            bg="red.50"
            borderColor="red.200"
            borderRadius="lg"
            leftIcon={<Trash2 size={14} />}
            fontSize="xs"
            color="#CE0037"
            boxShadow="sm"
            px={3}
          >
            Clear
          </Button>
        </Flex>
      </Flex>

      <NotificationFiltersBar
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
        filterOptions={filterOptions}
        showUnreadOnly={showUnreadOnly}
        onToggleUnread={() => setShowUnreadOnly((v) => !v)}
      />

      {/* ── Summary Stats ── */}
      <SimpleGrid
        as={motion.div}
        {...({} as any)}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        columns={{ base: 2, sm: 3, md: 5 }}
        spacing={3}
        mb={8}
      >
        {(["urgent", "warning", "approved", "info", "system"]).map((type) => {
          const cfg = typeConfig[type];
          const count = (notifications as any[]).filter((n: any) => n.type === type).length;
          const unread = (notifications as any[]).filter((n: any) => n.type === type && !n.read).length;
          return (
            <Box
              as={motion.div}
              {...({} as any)}
              key={type}
              whileHover={{ y: -2 }}
              onClick={() => setFilter(filter === type ? "all" : type)}
              bg={filter === type ? cfg.bg : "white"}
              border="1px solid"
              borderColor={filter === type ? cfg.border : "#e2e8f0"}
              borderRadius="xl"
              p={{ base: 3, md: 4 }}
              cursor="pointer"
              boxShadow="sm"
              transition="all 0.15s"
            >
              <Flex justify="space-between" align="center" mb={2}>
                <cfg.icon size={14} color={cfg.color} />
                {unread > 0 && (
                  <Badge bg={cfg.color} color="white" borderRadius="full" px={2} py={0.5} fontSize="2xs">
                    {unread}
                  </Badge>
                )}
              </Flex>
              <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="extrabold" color="#0f172a" letterSpacing="-0.5px">
                {count}
              </Text>
              <Text fontSize="2xs" color="#64748b" fontWeight="medium" mt={1}>
                {cfg.label}
              </Text>
            </Box>
          );
        })}
      </SimpleGrid>

      {/* ── Notification List ── */}
      {isLoading || isMounting ? (
        <VStack spacing={4} align="stretch">
           <SimpleGrid columns={5} spacing={3} mb={4}>
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} h="100px" borderRadius="xl" />)}
           </SimpleGrid>
           {[1, 2, 3, 4, 5].map(i => (
             <Skeleton key={i} h="80px" borderRadius="xl" />
           ))}
        </VStack>
      ) : Object.keys(grouped).length === 0 ? (
        <Flex
          as={motion.div}
          {...({} as any)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          direction="column"
          align="center"
          justify="center"
          py={16}
          color="#94a3b8"
        >
          <Bell size={40} color="#e2e8f0" style={{ marginBottom: "12px" }} />
          <Text fontSize="md" fontWeight="bold" color="#64748b" mb={1}>No notifications found</Text>
          <Text fontSize="sm">Try changing your filters or search query</Text>
        </Flex>
      ) : (
        Object.entries(grouped).map(([date, items]: [string, any[]]) => (
          <Box key={date} mb={7}>
            {/* Date group header */}
            <Flex align="center" gap={3} mb={4}>
              <Clock size={13} color="#94a3b8" />
              <Text fontSize="xs" fontWeight="bold" color="#94a3b8" textTransform="uppercase" letterSpacing="0.08em">
                {date}
              </Text>
              <Box flex={1} h="1px" bg="#f1f5f9" />
              <Text fontSize="xs" color="#cbd5e1">
                {items.length} notification{items.length > 1 ? "s" : ""}
              </Text>
            </Flex>

            {/* Cards */}
            <Flex direction="column" gap={2}>
              <AnimatePresence>
                {items.map((n: any, i: number) => (
                  <NotificationItemCard
                    key={n.id}
                    notification={n}
                    index={i}
                    cfg={typeConfig[n.type]}
                    onMarkRead={markRead}
                    onDelete={deleteNotif}
                  />
                ))}
              </AnimatePresence>
            </Flex>
          </Box>
        ))
      )}
    </Box>
  );
}
