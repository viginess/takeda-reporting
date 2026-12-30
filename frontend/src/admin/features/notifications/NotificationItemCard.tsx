import { memo } from "react";
import { motion } from "framer-motion";
import { Badge, Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { X } from "lucide-react";
import { getRelativeTime } from "../../../utils/common/date-utils";

interface NotificationItemCardProps {
  notification: any;
  index: number;
  cfg: { label: string; color: string; bg: string; border: string; icon: any };
  onMarkRead: (id: number) => void;
  onDelete: (id: number) => void;
}

export const NotificationItemCard = memo(function NotificationItemCard({
  notification: n,
  index: i,
  cfg,
  onMarkRead,
  onDelete,
}: NotificationItemCardProps) {
  return (
    <Flex
      as={motion.div}
      {...({} as any)}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12, height: 0, marginBottom: 0 }}
      transition={{ delay: i * 0.04, duration: 0.2 }}
      onClick={() => onMarkRead(n.id)}
      align="flex-start"
      gap={4}
      bg={n.read ? "white" : cfg.bg}
      border="1px solid"
      borderColor={n.read ? "#f1f5f9" : cfg.border}
      borderLeft="4px solid"
      borderLeftColor={n.read ? "#e2e8f0" : cfg.color}
      borderRadius="xl"
      p={4}
      cursor="pointer"
      boxShadow={n.read ? "none" : "sm"}
      whileHover={{ y: -1, boxShadow: "md" }}
    >
      <Flex
        w="36px"
        h="36px"
        borderRadius="lg"
        flexShrink={0}
        bg={n.read ? "#f8fafc" : cfg.bg}
        border="1px solid"
        borderColor={n.read ? "#e2e8f0" : cfg.border}
        align="center"
        justify="center"
      >
        <cfg.icon size={16} color={cfg.color} />
      </Flex>

      <Box flex={1} minW={0}>
        <Flex align="flex-start" justify="space-between" gap={3} mb={1}>
          <Text fontSize="sm" fontWeight={n.read ? "medium" : "bold"} color="#0f172a" lineHeight="1.4">
            {n.title}
          </Text>
          <Flex align="center" gap={2} flexShrink={0}>
            <Text fontSize="xs" color="#94a3b8" whiteSpace="nowrap">{getRelativeTime(n.createdAt)}</Text>
            {!n.read && <Box w="8px" h="8px" borderRadius="full" bg={cfg.color} flexShrink={0} />}
          </Flex>
        </Flex>
        <Text fontSize="sm" color="#64748b" lineHeight="1.5" mb={2}>
          {n.desc}
        </Text>
        <Flex align="center" gap={2}>
          <Badge bg={cfg.bg} color={cfg.color} border="1px solid" borderColor={cfg.border} borderRadius="md" px={2} py={0.5} fontSize="2xs">
            {cfg.label}
          </Badge>
          {n.reportId && <Text fontSize="xs" color="#94a3b8" fontFamily="monospace">{n.reportId}</Text>}
        </Flex>
      </Box>

      <IconButton
        as={motion.button}
        {...({} as any)}
        aria-label="Delete notification"
        icon={<X size={14} />}
        whileHover={{ scale: 1.1, color: "#CE0037" }}
        variant="ghost"
        size="xs"
        color="#94a3b8"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(n.id);
        }}
      />
    </Flex>
  );
});
