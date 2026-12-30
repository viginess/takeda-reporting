import { motion } from "framer-motion";
import { Badge, Box, Button, Card, Flex, Skeleton, Text, VStack } from "@chakra-ui/react";
import { AlertTriangle, ChevronRight, MoreHorizontal } from "lucide-react";

interface DashboardUrgentCasesProps {
  urgentReports: any[];
  urgentLoading: boolean;
  isMounting: boolean;
  onViewAll: () => void;
}

export function DashboardUrgentCases({
  urgentReports,
  urgentLoading,
  isMounting,
  onViewAll,
}: DashboardUrgentCasesProps) {
  return (
    <Card
      as={motion.div}
      {...({} as any)}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      borderRadius="2xl"
      border="1.5px solid"
      borderColor="red.300"
      boxShadow="0 2px 16px 0 rgba(206,0,55,0.10), 0 1px 4px 0 rgba(206,0,55,0.07)"
      mb={6}
      overflow="hidden"
    >
      <Flex
        p={{ base: 3, sm: 4 }}
        px={{ base: 4, sm: 5 }}
        borderBottom="1px solid"
        borderColor="red.100"
        justify="space-between"
        align="center"
        bg="red.50"
      >
        <Flex align="center" gap={2}>
          <AlertTriangle size={16} color="#ef4444" />
          <Text fontWeight="bold" fontSize="sm" color="#0f172a">Urgent Reports</Text>
          <Badge bg="red.500" color="white" borderRadius="full" px={2} py={0.5}>{urgentReports.length}</Badge>
        </Flex>
        <Button variant="link" color="#CE0037" size="xs" rightIcon={<ChevronRight size={14} />} onClick={onViewAll}>
          View all
        </Button>
      </Flex>
      <Box overflowX="auto">
        {urgentLoading || isMounting ? (
          <VStack p={4} align="stretch" spacing={3}>
            {[1, 2, 3].map((i) => <Skeleton key={i} h="48px" borderRadius="lg" />)}
          </VStack>
        ) : urgentReports.length === 0 ? (
          <Flex p={10} justify="center"><Text color="#64748b" fontSize="sm">No urgent reports found</Text></Flex>
        ) : (
          <Box minW={{ base: "600px", md: "unset" }}>
            {urgentReports.map((r: any, i: number) => {
              const s = r.severity === "Critical"
                ? { bg: "red.50", text: "red.600", dot: "red.600" }
                : { bg: "orange.50", text: "orange.600", dot: "orange.600" };
              return (
                <Flex
                  as={motion.div}
                  key={r.id}
                  {...({} as any)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                  whileHover={{ background: "#f8fafc" }}
                  align="center"
                  p={3}
                  px={5}
                  borderBottom={i < urgentReports.length - 1 ? "1px solid" : "none"}
                  borderColor="#f1f5f9"
                  gap={4}
                  cursor="pointer"
                  onClick={onViewAll}
                >
                  <Text fontFamily="monospace" fontSize="xs" color="#94a3b8" w="80px" flexShrink={0}>{r.id}</Text>
                  <Text flex={1} fontSize="sm" fontWeight="medium" color="#0f172a" noOfLines={1}>{r.title}</Text>
                  <Flex bg={s.bg} color={s.text} fontSize="2xs" fontWeight="bold" px={3} py={1} borderRadius="full" align="center" gap={2} flexShrink={0}>
                    <Box w="6px" h="6px" borderRadius="full" bg={s.dot} />
                    {r.severity}
                  </Flex>
                  <Text fontSize="xs" color="#94a3b8" w="90px" textAlign="right" flexShrink={0}>{r.due}</Text>
                  <MoreHorizontal size={15} color="#cbd5e1" />
                </Flex>
              );
            })}
          </Box>
        )}
      </Box>
    </Card>
  );
}
