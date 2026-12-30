import { motion } from "framer-motion";
import {
  Box, SimpleGrid, Text, VStack, Flex, Checkbox, Skeleton,
  Center, useBreakpointValue
} from "@chakra-ui/react";
import type { Report } from "../../types";
import { ReportDesktopRow, ReportMobileCard } from "./ReportTableRows";

interface ReportTableProps {
  filtered: Report[];
  selectedReport: Report | null;
  selectedReportIds: string[];
  isLoading: boolean;
  isMounting: boolean;
  isError: boolean;
  onRowClick: (r: Report) => void;
  onToggleSelectAll: () => void;
  onToggleSelectReport: (id: string, e: React.MouseEvent | React.ChangeEvent) => void;
}

export function ReportTable({
  filtered,
  selectedReport,
  selectedReportIds,
  isLoading,
  isMounting,
  isError,
  onRowClick,
  onToggleSelectAll,
  onToggleSelectReport,
}: ReportTableProps) {
  const isMobile = useBreakpointValue({ base: true, lg: false });

  if (isLoading || isMounting) {
    return (
      <Box w="full" bg="white" p={6} borderRadius="2xl" border="1px solid" borderColor="#e2e8f0">
        <VStack align="stretch" spacing={5}>
          <Skeleton h="40px" w="200px" borderRadius="md" mb={2} />
          <Flex gap={4} mb={4}>
            <Skeleton h="40px" flex={1} borderRadius="lg" />
            <Skeleton h="40px" w="150px" borderRadius="lg" />
            <Skeleton h="40px" w="150px" borderRadius="lg" />
          </Flex>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Flex key={i} gap={6} align="center" py={2} borderBottom="1px solid" borderColor="#f1f5f9">
              <Skeleton h="20px" w="80px" />
              <Skeleton h="20px" flex={1} />
              <Skeleton h="20px" w="100px" />
              <Skeleton h="20px" w="80px" />
              <Skeleton h="20px" w="60px" />
            </Flex>
          ))}
        </VStack>
      </Box>
    );
  }

  if (isError) return null;

  if (isMobile && !selectedReport) {
    return (
      <Box overflowY="auto" maxH="calc(100vh - 200px)" w="full" px={1}>
        <VStack align="stretch" spacing={4} pb={20}>
          {filtered.map((r, i) => (
            <ReportMobileCard
              key={r.originalId || r.id}
              report={r}
              index={i}
              isChecked={selectedReportIds.includes(r.originalId || r.id)}
              onRowClick={onRowClick}
              onToggleSelect={onToggleSelectReport}
            />
          ))}
          {filtered.length === 0 && (
            <Center p={20} flexDirection="column" gap={4}>
              <Box p={6} bg="gray.50" borderRadius="full">
                <Text fontSize="3xl">🔍</Text>
              </Box>
              <Text color="#94a3b8" fontWeight="bold" fontSize="lg">No reports match your filters</Text>
            </Center>
          )}
        </VStack>
      </Box>
    );
  }

  return (
    <Box
      as={motion.div as any}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.12 } as any}
      w={selectedReport ? { base: "100%", lg: "420px" } : "100%"}
      flexShrink={0}
      bg="white"
      borderRadius="2xl"
      border="1px solid"
      borderColor="#e2e8f0"
      overflow="hidden"
      display={selectedReport ? { base: "none", lg: "block" } : "block"}
    >
      <Box overflowX="auto">
        <SimpleGrid
          columns={selectedReport ? 1 : 7}
          gap={0}
          p="12px 18px"
          bg="#f8fafc"
          borderBottom="1px solid"
          borderColor="#f1f5f9"
          templateColumns={selectedReport ? "1fr" : "44px 100px 1fr 110px 100px 100px 90px"}
          minW={selectedReport ? "auto" : "800px"}
        >
          {selectedReport ? (
            <Text fontSize="2xs" fontWeight="bold" color="#94a3b8" textTransform="uppercase" letterSpacing="0.06em">
              Selected Reports Match
            </Text>
          ) : (
            <>
              <Box display="flex" alignItems="center" pl={1}>
                <Checkbox
                  colorScheme="red"
                  isChecked={filtered.length > 0 && selectedReportIds.length === filtered.length}
                  isIndeterminate={selectedReportIds.length > 0 && selectedReportIds.length < filtered.length}
                  onChange={onToggleSelectAll}
                />
              </Box>
              {["ID", "Drug / Reporter", "Status", "Severity", "Regulatory", "Type"].map((h, i) => (
                <Box key={h} display="flex" alignItems="center" justifyContent={i >= 2 ? "center" : "flex-start"} px={1}>
                  <Text fontSize="2xs" fontWeight="bold" color="#94a3b8" textTransform="uppercase" letterSpacing="0.06em">{h}</Text>
                </Box>
              ))}
            </>
          )}
        </SimpleGrid>

        <Box overflowY="auto" maxH="calc(100vh - 280px)" minW={selectedReport ? "auto" : "800px"}>
          {filtered.map((r, i) => {
            const rowId = r.originalId || r.id;
            return (
              <ReportDesktopRow
                key={rowId}
                report={r}
                index={i}
                isSelected={selectedReport?.originalId === rowId}
                isChecked={selectedReportIds.includes(rowId)}
                compact={!!selectedReport}
                onRowClick={onRowClick}
                onToggleSelect={onToggleSelectReport}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
