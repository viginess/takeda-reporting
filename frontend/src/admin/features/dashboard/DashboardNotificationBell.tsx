import { AnimatePresence, motion } from "framer-motion";
import { Box, Button, Flex, IconButton, Text } from "@chakra-ui/react";
import { AlertCircle, AlertTriangle, Bell, User, X } from "lucide-react";
import { getRelativeTime } from "../../../utils/common/date-utils";

const notifStyle = {
  urgent: { border: "#a1002b", bg: "red.50", icon: AlertTriangle, color: "#ef4444" },
  info: { border: "#CE0037", bg: "red.50", icon: Bell, color: "#CE0037" },
  account: { border: "#E31C5F", bg: "purple.50", icon: User, color: "#E31C5F" },
  warning: { border: "#f59e0b", bg: "yellow.50", icon: AlertCircle, color: "#f59e0b" },
};

interface DashboardNotificationBellProps {
  notifOpen: boolean;
  onToggle: () => void;
  visibleNotifs: any[];
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
}

export function DashboardNotificationBell({
  notifOpen,
  onToggle,
  visibleNotifs,
  onMarkRead,
  onMarkAllRead,
}: DashboardNotificationBellProps) {
  return (
    <Box position="relative" w={{ base: "full", sm: "auto" }}>
      <Button
        as={motion.button}
        {...({} as any)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onToggle}
        variant="outline"
        bg="white"
        borderColor="#e2e8f0"
        borderRadius="xl"
        px={4}
        py={2}
        boxShadow="sm"
        leftIcon={<Bell size={17} color="#0f172a" />}
        position="relative"
        w={{ base: "full", sm: "auto" }}
      >
        <Text fontSize="sm" fontWeight="medium" color="#0f172a">Notifications</Text>
        {visibleNotifs.length > 0 && (
          <Flex
            position="absolute"
            top="-4px"
            right="-4px"
            bg="#CE0037"
            color="white"
            borderRadius="full"
            w="20px"
            h="20px"
            fontSize="xs"
            fontWeight="bold"
            align="center"
            justify="center"
            border="2px solid"
            borderColor="#f8fafc"
          >
            {visibleNotifs.length}
          </Flex>
        )}
      </Button>

      <AnimatePresence>
        {notifOpen && (
          <Box
            as={motion.div}
            {...({} as any)}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            position="absolute"
            top="calc(100% + 10px)"
            right={0}
            w={{ base: "calc(100vw - 32px)", sm: "340px" }}
            bg="white"
            border="1px solid"
            borderColor="#e2e8f0"
            borderRadius="2xl"
            boxShadow="xl"
            zIndex={100}
            overflow="hidden"
          >
            <Flex p={4} borderBottom="1px solid" borderColor="#f1f5f9" justify="space-between" align="center">
              <Text fontWeight="bold" fontSize="sm" color="#0f172a">Notifications</Text>
              <Text fontSize="xs" color="#CE0037" fontWeight="semibold" cursor="pointer" onClick={onMarkAllRead}>
                Clear all
              </Text>
            </Flex>

            <Box maxH="400px" overflowY="auto">
              {visibleNotifs.length === 0 ? (
                <Text p={6} textAlign="center" color="#94a3b8" fontSize="sm">All caught up!</Text>
              ) : (
                visibleNotifs.map((n) => {
                  const s = notifStyle[n.type as keyof typeof notifStyle] || notifStyle.info;
                  return (
                    <Flex
                      as={motion.div}
                      key={n.id}
                      {...({} as any)}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      p={3}
                      px={4}
                      borderLeft="3px solid"
                      borderLeftColor={s.border}
                      bg={s.bg}
                      borderBottom="1px solid"
                      borderBottomColor="#f1f5f9"
                      align="flex-start"
                      gap={3}
                    >
                      <Box mt={1}><s.icon size={16} color={s.color} /></Box>
                      <Box flex={1}>
                        <Text fontWeight="semibold" fontSize="xs" color="#0f172a" m={0}>{n.title}</Text>
                        <Text fontSize="xs" color="#64748b" mt={1} mb={1}>{n.desc}</Text>
                        <Text fontSize="2xs" color="#94a3b8">{getRelativeTime(n.createdAt)}</Text>
                      </Box>
                      <IconButton
                        aria-label="dismiss"
                        icon={<X size={13} />}
                        variant="ghost"
                        size="xs"
                        color="#94a3b8"
                        onClick={() => onMarkRead(n.id)}
                      />
                    </Flex>
                  );
                })
              )}
            </Box>
          </Box>
        )}
      </AnimatePresence>
    </Box>
  );
}
