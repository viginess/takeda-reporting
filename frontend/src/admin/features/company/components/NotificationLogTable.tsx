import { useState } from "react";
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Text,
  Skeleton,
  VStack,
  Tooltip,
  Box,
  Button,
  Flex,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { RefreshCw } from "lucide-react";
import { trpc } from "../../../../utils/config/trpc";
import { NotificationLogDrawer } from "./NotificationLogDrawer";

interface NotificationLogTableProps {
  companyId?: string;
}

export function NotificationLogTable({ companyId }: NotificationLogTableProps) {
  const utils = trpc.useContext();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const toast = useToast();

  const { data: logs, isLoading } = trpc.company.getNotificationLogs.useQuery({
    companyId,
    limit: 25
  });

  const syncMutation = trpc.company.syncInboxes.useMutation({
    onSuccess: () => {
      utils.company.getNotificationLogs.invalidate();
      utils.company.getStats.invalidate();
    }
  });

  const resendMutation = trpc.company.resendNotification.useMutation({
    onSuccess: () => {
      utils.company.getNotificationLogs.invalidate();
      onClose();
      toast({ title: "Resend successful", status: "success" });
    },
    onError: () => {
      toast({ title: "Resend failed", status: "error" });
    }
  });

  const handleRowClick = (log: any) => {
    if (log.status?.toLowerCase() === 'failed' || log.lastError) {
      setSelectedLog(log);
      onOpen();
    }
  };

  if (isLoading) {
    return (
      <VStack align="stretch" spacing={2}>
        {[1, 2, 3].map(i => (
          <Skeleton key={i} h="40px" borderRadius="md" />
        ))}
      </VStack>
    );
  }

  if (!logs?.length) {
    return (
      <Box py={10} textAlign="center">
        <Text color="gray.400" fontSize="sm">No notification records found.</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Flex justify="flex-end" mb={3}>
        <Button 
          size="xs" 
          leftIcon={<RefreshCw size={12} />} 
          colorScheme="blue" 
          variant="outline"
          isLoading={syncMutation.isPending}
          onClick={() => syncMutation.mutate()}
          loadingText="Syncing with IONOS..."
          borderRadius="lg"
        >
          Check for Bounces
        </Button>
      </Flex>
      <Box overflowX="auto">
        <Table variant="simple" size="sm">
      <Thead>
        <Tr>
          <Th color="gray.400" fontSize="2xs" px={2}>Report ID</Th>
          {!companyId && <Th color="gray.400" fontSize="2xs">Recipient</Th>}
          <Th color="gray.400" fontSize="2xs" px={2}>Status</Th>
          <Th color="gray.400" fontSize="2xs" px={2}>Time</Th>
          {!companyId && <Th color="gray.400" fontSize="2xs">Protocol</Th>}
        </Tr>
      </Thead>
      <Tbody>
        {logs.map((log) => {
          const isFailed = log.status?.toLowerCase() === 'failed' || log.lastError;
          return (
            <Tr 
              key={log.id} 
              _hover={{ bg: "gray.50", cursor: isFailed ? "pointer" : "default" }} 
              transition="background 0.2s"
              onClick={() => handleRowClick(log)}
            >
              <Td px={2}>
                <Box bg="gray.100" px={2} py={1} borderRadius="md" w="fit-content">
                  <Text fontWeight="800" fontSize="2xs" color="#CE0037" fontFamily="mono">
                    {log.referenceId?.substring(0, 10) || `#R-${log.reportId.substring(0,6)}`}
                  </Text>
                </Box>
              </Td>
              {!companyId && (
                <Td>
                  <VStack align="start" spacing={0}>
                    <Text fontSize="xs" color="#1e293b" fontWeight="700">{log.companyName || "Unknown"}</Text>
                    <Text fontSize="3xs" color="gray.400">Recipient</Text>
                  </VStack>
                </Td>
              )}
              <Td px={2}>
                <Tooltip label={isFailed ? "Click for Full Log" : "Delivered"}>
                  <Badge 
                    colorScheme={log.status?.toLowerCase() === 'sent' ? 'green' : 'red'} 
                    variant="solid"
                    px={2}
                    py={0.5}
                    borderRadius="full"
                    fontSize="3xs"
                    textTransform="uppercase"
                  >
                    {log.status?.toLowerCase() === 'sent' ? 'SENT' : 'FAILED'}
                  </Badge>
                </Tooltip>
              </Td>
              <Td px={2}>
                <VStack align="start" spacing={0}>
                  <Text fontSize="2xs" color="gray.700" fontWeight="600" whiteSpace="nowrap">
                    {new Date(log.sentAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  {!companyId && (
                    <Text fontSize="3xs" color="gray.400" fontWeight="bold">
                      {new Date(log.sentAt!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  )}
                </VStack>
              </Td>
              {!companyId && (
                <Td>
                  <Badge variant="subtle" colorScheme="blue" fontSize="3xs" px={2} borderRadius="md">E2B R3</Badge>
                </Td>
              )}
            </Tr>
          );
        })}
      </Tbody>
    </Table>
    </Box>

    <NotificationLogDrawer
      isOpen={isOpen}
      onClose={onClose}
      selectedLog={selectedLog}
      isResending={resendMutation.isPending}
      onResend={(notificationId) => resendMutation.mutate({ notificationId })}
    />
    </Box>
  );
}
